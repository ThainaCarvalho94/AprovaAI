-- =============================================================================
-- Módulo Flashcards: favoritos, revisão espaçada (SM-2) e seed inicial.
-- =============================================================================

alter table public.flashcard_decks
  add column if not exists is_favorite boolean not null default false;

comment on column public.flashcard_decks.is_favorite is
  'Marca baralhos favoritos do usuário dono do deck.';

create index if not exists flashcard_decks_user_favorite_idx
  on public.flashcard_decks (user_id, is_favorite)
  where is_favorite;

-- -----------------------------------------------------------------------------
-- Revisão espaçada (SM-2 simplificado) + log + stats diárias
-- -----------------------------------------------------------------------------

create or replace function public.review_flashcard(
  p_flashcard_id uuid,
  p_rating public.flashcard_rating
)
returns public.flashcard_progress
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_progress public.flashcard_progress;
  v_ease numeric(4, 2);
  v_interval integer;
  v_reps integer;
  v_due timestamptz;
  v_timezone text;
  v_today date;
  v_can_access boolean;
begin
  if v_user_id is null then
    raise exception 'Usuário não autenticado.';
  end if;

  if p_flashcard_id is null then
    raise exception 'Informe o flashcard.';
  end if;

  if p_rating is null then
    raise exception 'Informe a avaliação da revisão.';
  end if;

  select exists (
    select 1
    from public.flashcards f
    join public.flashcard_decks d on d.id = f.deck_id
    where f.id = p_flashcard_id
      and (d.user_id = v_user_id or d.is_public or d.user_id is null)
  )
  into v_can_access;

  if not coalesce(v_can_access, false) then
    raise exception 'Flashcard não encontrado ou sem permissão.';
  end if;

  select *
  into v_progress
  from public.flashcard_progress
  where user_id = v_user_id
    and flashcard_id = p_flashcard_id
  for update;

  if not found then
    insert into public.flashcard_progress (user_id, flashcard_id)
    values (v_user_id, p_flashcard_id)
    returning * into v_progress;
  end if;

  v_ease := coalesce(v_progress.ease_factor, 2.50);
  v_interval := coalesce(v_progress.interval_days, 0);
  v_reps := coalesce(v_progress.repetitions, 0);

  if p_rating = 'again' then
    v_reps := 0;
    v_interval := 0;
    v_ease := greatest(1.30, v_ease - 0.20);
    v_due := timezone('utc', now()) + interval '10 minutes';
  elsif p_rating = 'hard' then
    v_ease := greatest(1.30, v_ease - 0.15);
    if v_reps = 0 then
      v_interval := 1;
    else
      v_interval := greatest(1, round(v_interval * 1.2)::integer);
    end if;
    v_reps := v_reps + 1;
    v_due := timezone('utc', now()) + make_interval(days => v_interval);
  elsif p_rating = 'good' then
    if v_reps = 0 then
      v_interval := 1;
    elsif v_reps = 1 then
      v_interval := 6;
    else
      v_interval := greatest(1, round(v_interval * v_ease)::integer);
    end if;
    v_reps := v_reps + 1;
    v_due := timezone('utc', now()) + make_interval(days => v_interval);
  else
    -- easy
    v_ease := least(3.00, v_ease + 0.15);
    if v_reps = 0 then
      v_interval := 4;
    elsif v_reps = 1 then
      v_interval := 10;
    else
      v_interval := greatest(1, round(v_interval * v_ease * 1.3)::integer);
    end if;
    v_reps := v_reps + 1;
    v_due := timezone('utc', now()) + make_interval(days => v_interval);
  end if;

  update public.flashcard_progress
  set
    ease_factor = v_ease,
    interval_days = v_interval,
    repetitions = v_reps,
    due_at = v_due,
    last_rating = p_rating,
    last_reviewed_at = timezone('utc', now()),
    updated_at = timezone('utc', now())
  where id = v_progress.id
  returning * into v_progress;

  insert into public.flashcard_reviews (user_id, flashcard_id, rating)
  values (v_user_id, p_flashcard_id, p_rating);

  select coalesce(nullif(trim(p.timezone), ''), 'America/Sao_Paulo')
  into v_timezone
  from public.profiles p
  where p.id = v_user_id;

  v_today := (timezone(v_timezone, now()))::date;

  insert into public.user_daily_stats (user_id, day, flashcards_reviewed)
  values (v_user_id, v_today, 1)
  on conflict (user_id, day) do update
    set flashcards_reviewed =
          public.user_daily_stats.flashcards_reviewed + excluded.flashcards_reviewed,
        updated_at = timezone('utc', now());

  return v_progress;
end;
$$;

comment on function public.review_flashcard(uuid, public.flashcard_rating) is
  'Aplica SM-2 simplificado, registra a revisão e incrementa flashcards_reviewed do dia.';

revoke all on function public.review_flashcard(uuid, public.flashcard_rating) from public;
grant execute on function public.review_flashcard(uuid, public.flashcard_rating) to authenticated;

-- -----------------------------------------------------------------------------
-- Garante progresso inicial (cartões novos entram na fila como "devidos")
-- -----------------------------------------------------------------------------

create or replace function public.ensure_flashcard_progress(p_deck_id uuid)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_inserted integer := 0;
  v_can_access boolean;
begin
  if v_user_id is null then
    raise exception 'Usuário não autenticado.';
  end if;

  if p_deck_id is null then
    raise exception 'Informe o baralho.';
  end if;

  select exists (
    select 1
    from public.flashcard_decks d
    where d.id = p_deck_id
      and (d.user_id = v_user_id or d.is_public or d.user_id is null)
  )
  into v_can_access;

  if not coalesce(v_can_access, false) then
    raise exception 'Baralho não encontrado ou sem permissão.';
  end if;

  with missing as (
    select f.id
    from public.flashcards f
    where f.deck_id = p_deck_id
      and not exists (
        select 1
        from public.flashcard_progress fp
        where fp.user_id = v_user_id
          and fp.flashcard_id = f.id
      )
  ),
  inserted as (
    insert into public.flashcard_progress (user_id, flashcard_id, due_at)
    select v_user_id, missing.id, timezone('utc', now())
    from missing
    returning 1
  )
  select count(*)::integer into v_inserted from inserted;

  return coalesce(v_inserted, 0);
end;
$$;

comment on function public.ensure_flashcard_progress(uuid) is
  'Cria linhas de progresso para cartões novos do baralho (due_at = agora).';

revoke all on function public.ensure_flashcard_progress(uuid) from public;
grant execute on function public.ensure_flashcard_progress(uuid) to authenticated;

create or replace function public.ensure_user_flashcard_progress()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_inserted integer := 0;
begin
  if v_user_id is null then
    raise exception 'Usuário não autenticado.';
  end if;

  with missing as (
    select f.id
    from public.flashcards f
    join public.flashcard_decks d on d.id = f.deck_id
    where d.user_id = v_user_id
      and not exists (
        select 1
        from public.flashcard_progress fp
        where fp.user_id = v_user_id
          and fp.flashcard_id = f.id
      )
  ),
  inserted as (
    insert into public.flashcard_progress (user_id, flashcard_id, due_at)
    select v_user_id, missing.id, timezone('utc', now())
    from missing
    returning 1
  )
  select count(*)::integer into v_inserted from inserted;

  return coalesce(v_inserted, 0);
end;
$$;

comment on function public.ensure_user_flashcard_progress() is
  'Cria progresso SRS para todos os cartões dos baralhos do usuário autenticado.';

revoke all on function public.ensure_user_flashcard_progress() from public;
grant execute on function public.ensure_user_flashcard_progress() to authenticated;
