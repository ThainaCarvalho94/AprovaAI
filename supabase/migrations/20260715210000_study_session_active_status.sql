-- =============================================================================
-- Status de ciclo de vida da sessão + retomada automática de sessão ativa
-- por subassunto (ou assunto, quando não houver subassunto).
-- =============================================================================

do $$
begin
  if not exists (
    select 1
    from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where t.typname = 'study_session_lifecycle_status'
      and n.nspname = 'public'
  ) then
    create type public.study_session_lifecycle_status as enum (
      'active',
      'completed',
      'abandoned'
    );
  end if;
end
$$;

comment on type public.study_session_lifecycle_status is
  'Ciclo de vida da Study Session: active enquanto o cronômetro corre; completed ao finalizar.';

alter table public.study_sessions
  add column if not exists status public.study_session_lifecycle_status;

update public.study_sessions
set status = case
  when ended_at is null then 'active'::public.study_session_lifecycle_status
  else 'completed'::public.study_session_lifecycle_status
end
where status is null;

alter table public.study_sessions
  alter column status set default 'active'::public.study_session_lifecycle_status;

alter table public.study_sessions
  alter column status set not null;

comment on column public.study_sessions.status is
  'active = sessão em andamento; completed = finalizada; abandoned = descartada.';

create index if not exists study_sessions_active_subtopic_idx
  on public.study_sessions (user_id, contest_subtopic_id, started_at desc)
  where status = 'active' and contest_subtopic_id is not null;

create index if not exists study_sessions_active_topic_idx
  on public.study_sessions (user_id, contest_topic_id, started_at desc)
  where status = 'active' and contest_subtopic_id is null and contest_topic_id is not null;

-- -----------------------------------------------------------------------------
-- start: reabre sessão ativa do mesmo subassunto em vez de criar outra
-- -----------------------------------------------------------------------------

create or replace function public.start_contest_study_session(
  p_user_contest_id uuid,
  p_contest_subject_id uuid,
  p_contest_topic_id uuid default null,
  p_contest_subtopic_id uuid default null,
  p_started_at timestamptz default null,
  p_planned_minutes integer default null,
  p_source text default 'manual',
  p_recommendation_id uuid default null,
  p_title text default null,
  p_kind public.study_session_kind default 'pomodoro',
  p_target_questions integer default null,
  p_target_flashcards integer default null
)
returns public.study_sessions
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_session public.study_sessions;
  v_catalog_subject_id uuid;
  v_title text := nullif(trim(p_title), '');
  v_source text := coalesce(nullif(trim(p_source), ''), 'manual');
  v_started timestamptz := coalesce(p_started_at, timezone('utc', now()));
  v_planned_seconds integer;
begin
  if v_user_id is null then
    raise exception 'Usuário não autenticado.';
  end if;

  if p_user_contest_id is null then
    raise exception 'Informe o concurso ativo.';
  end if;

  if p_contest_subject_id is null then
    raise exception 'Informe a matéria do concurso.';
  end if;

  if v_source not in ('manual', 'recommended', 'mission', 'review') then
    raise exception 'Origem de sessão inválida.';
  end if;

  if not exists (
    select 1
    from public.user_contests uc
    where uc.id = p_user_contest_id
      and uc.user_id = v_user_id
  ) then
    raise exception 'Concurso não encontrado.';
  end if;

  select cs.subject_id, coalesce(v_title, cs.name)
  into v_catalog_subject_id, v_title
  from public.contest_subjects cs
  where cs.id = p_contest_subject_id
    and cs.user_contest_id = p_user_contest_id;

  if not found then
    raise exception 'Matéria inválida para o concurso ativo.';
  end if;

  if p_contest_topic_id is not null and not exists (
    select 1
    from public.contest_topics ct
    where ct.id = p_contest_topic_id
      and ct.contest_subject_id = p_contest_subject_id
  ) then
    raise exception 'Assunto inválido para a matéria selecionada.';
  end if;

  if p_contest_subtopic_id is not null and not exists (
    select 1
    from public.contest_subtopics cst
    where cst.id = p_contest_subtopic_id
      and cst.contest_topic_id = p_contest_topic_id
  ) then
    raise exception 'Subassunto inválido para o assunto selecionado.';
  end if;

  if p_planned_minutes is not null and p_planned_minutes > 0 then
    v_planned_seconds := p_planned_minutes * 60;
  else
    v_planned_seconds := null;
  end if;

  -- Retoma sessão ativa do mesmo subassunto (ou assunto, se não houver subassunto).
  v_session := null;
  if p_contest_subtopic_id is not null then
    select *
    into v_session
    from public.study_sessions ss
    where ss.user_id = v_user_id
      and ss.user_contest_id = p_user_contest_id
      and ss.contest_subtopic_id = p_contest_subtopic_id
      and ss.status = 'active'
      and ss.ended_at is null
    order by ss.started_at desc
    limit 1;
  elsif p_contest_topic_id is not null then
    select *
    into v_session
    from public.study_sessions ss
    where ss.user_id = v_user_id
      and ss.user_contest_id = p_user_contest_id
      and ss.contest_topic_id = p_contest_topic_id
      and ss.contest_subtopic_id is null
      and ss.status = 'active'
      and ss.ended_at is null
    order by ss.started_at desc
    limit 1;
  end if;

  if v_session.id is not null then
    return v_session;
  end if;

  if p_recommendation_id is not null then
    update public.study_recommendations_user r
    set status = 'in_progress'
    where r.id = p_recommendation_id
      and r.user_id = v_user_id
      and r.status in ('pending', 'in_progress');
  end if;

  insert into public.study_sessions (
    user_id,
    subject_id,
    user_contest_id,
    contest_subject_id,
    contest_topic_id,
    contest_subtopic_id,
    recommendation_id,
    source,
    kind,
    title,
    planned_duration_seconds,
    duration_seconds,
    target_questions,
    target_flashcards,
    started_at,
    ended_at,
    status
  )
  values (
    v_user_id,
    v_catalog_subject_id,
    p_user_contest_id,
    p_contest_subject_id,
    p_contest_topic_id,
    p_contest_subtopic_id,
    p_recommendation_id,
    v_source,
    coalesce(p_kind, 'pomodoro'::public.study_session_kind),
    v_title,
    v_planned_seconds,
    0,
    p_target_questions,
    p_target_flashcards,
    v_started,
    null,
    'active'::public.study_session_lifecycle_status
  )
  returning * into v_session;

  return v_session;
end;
$$;

comment on function public.start_contest_study_session(
  uuid, uuid, uuid, uuid, timestamptz, integer, text, uuid, text,
  public.study_session_kind, integer, integer
) is
  'Inicia sessão ativa no concurso (status=active) ou reabre a ativa do mesmo subassunto.';

-- -----------------------------------------------------------------------------
-- finish: marca status = completed
-- -----------------------------------------------------------------------------

create or replace function public.finish_contest_study_session(
  p_session_id uuid,
  p_duration_seconds integer,
  p_ended_at timestamptz default null,
  p_session_feedback jsonb default '{}'::jsonb,
  p_notes text default null
)
returns public.study_sessions
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_session public.study_sessions;
  v_timezone text;
  v_today date;
  v_yesterday date;
  v_last_study date;
  v_streak integer;
  v_best integer;
  v_hours numeric(10, 2);
  v_mastery_boost numeric(5, 2);
  v_topic_completion numeric(5, 2);
  v_contest_subject_id uuid;
begin
  if v_user_id is null then
    raise exception 'Usuário não autenticado.';
  end if;

  if p_session_id is null then
    raise exception 'Informe a sessão.';
  end if;

  if p_duration_seconds is null or p_duration_seconds < 1 then
    raise exception 'A sessão precisa ter pelo menos 1 segundo.';
  end if;

  select *
  into v_session
  from public.study_sessions ss
  where ss.id = p_session_id
    and ss.user_id = v_user_id
  for update;

  if not found then
    raise exception 'Sessão não encontrada.';
  end if;

  if v_session.ended_at is not null or v_session.status = 'completed' then
    return v_session;
  end if;

  select coalesce(nullif(trim(p.timezone), ''), 'America/Sao_Paulo')
  into v_timezone
  from public.profiles p
  where p.id = v_user_id;

  v_today := (timezone(v_timezone, now()))::date;
  v_yesterday := v_today - 1;
  v_hours := round(p_duration_seconds::numeric / 3600.0, 2);
  v_mastery_boost := least(8, greatest(1, round(p_duration_seconds::numeric / 300.0, 2)));
  v_topic_completion := least(12, greatest(1, round(p_duration_seconds::numeric / 180.0, 2)));

  update public.study_sessions ss
  set
    duration_seconds = p_duration_seconds,
    ended_at = coalesce(p_ended_at, timezone('utc', now())),
    notes = coalesce(nullif(trim(p_notes), ''), ss.notes),
    session_feedback = coalesce(p_session_feedback, '{}'::jsonb),
    status = 'completed'::public.study_session_lifecycle_status
  where ss.id = v_session.id
  returning * into v_session;

  insert into public.user_daily_stats (user_id, day, study_seconds)
  values (v_user_id, v_today, p_duration_seconds)
  on conflict (user_id, day) do update
    set study_seconds = public.user_daily_stats.study_seconds + excluded.study_seconds,
        updated_at = timezone('utc', now());

  if v_session.contest_topic_id is not null and v_session.user_contest_id is not null then
    insert into public.subject_progress (
      subject_id,
      user_id,
      user_contest_id,
      completion_percentage,
      hours_studied,
      last_review
    )
    values (
      v_session.contest_topic_id,
      v_user_id,
      v_session.user_contest_id,
      least(100, v_topic_completion),
      v_hours,
      timezone('utc', now())
    )
    on conflict (subject_id, user_id) do update
      set
        hours_studied = public.subject_progress.hours_studied + excluded.hours_studied,
        completion_percentage = least(
          100,
          public.subject_progress.completion_percentage + v_topic_completion
        ),
        last_review = timezone('utc', now()),
        updated_at = timezone('utc', now());

    select ct.contest_subject_id
    into v_contest_subject_id
    from public.contest_topics ct
    where ct.id = v_session.contest_topic_id;

    if v_contest_subject_id is not null then
      perform public.refresh_contest_subject_progress(v_contest_subject_id);
    end if;
  end if;

  if v_session.contest_subtopic_id is not null and v_session.user_contest_id is not null then
    insert into public.contest_subtopic_progress (
      contest_subtopic_id,
      user_id,
      user_contest_id,
      mastery_percent,
      hours_studied,
      last_studied_at,
      status
    )
    values (
      v_session.contest_subtopic_id,
      v_user_id,
      v_session.user_contest_id,
      least(100, v_mastery_boost),
      v_hours,
      timezone('utc', now()),
      'in_progress'
    )
    on conflict (contest_subtopic_id, user_id) do update
      set
        hours_studied = public.contest_subtopic_progress.hours_studied + excluded.hours_studied,
        mastery_percent = least(
          100,
          public.contest_subtopic_progress.mastery_percent + v_mastery_boost
        ),
        last_studied_at = timezone('utc', now()),
        status = case
          when least(
            100,
            public.contest_subtopic_progress.mastery_percent + v_mastery_boost
          ) >= 100 then 'mastered'::public.contest_progress_status
          when least(
            100,
            public.contest_subtopic_progress.mastery_percent + v_mastery_boost
          ) >= 40 then 'in_progress'::public.contest_progress_status
          else 'in_progress'::public.contest_progress_status
        end,
        updated_at = timezone('utc', now());
  end if;

  if v_session.recommendation_id is not null then
    update public.study_recommendations_user r
    set
      status = 'done',
      completed_at = timezone('utc', now())
    where r.id = v_session.recommendation_id
      and r.user_id = v_user_id;
  end if;

  select p.last_study_date, p.streak_current, p.streak_best
  into v_last_study, v_streak, v_best
  from public.profiles p
  where p.id = v_user_id
  for update;

  if v_last_study is distinct from v_today then
    if v_last_study = v_yesterday then
      v_streak := coalesce(v_streak, 0) + 1;
    else
      v_streak := 1;
    end if;

    v_best := greatest(coalesce(v_best, 0), v_streak);

    update public.profiles p
    set
      last_study_date = v_today,
      streak_current = v_streak,
      streak_best = v_best
    where p.id = v_user_id;
  end if;

  if v_session.subject_id is not null and exists (
    select 1
    from public.user_subjects us
    where us.user_id = v_user_id
      and us.subject_id = v_session.subject_id
  ) then
    update public.user_subjects us
    set
      last_studied_at = timezone('utc', now()),
      progress_percent = least(
        100,
        us.progress_percent + least(15, greatest(1, round(p_duration_seconds::numeric / 60.0, 2)))
      )
    where us.user_id = v_user_id
      and us.subject_id = v_session.subject_id;
  end if;

  return v_session;
end;
$$;

comment on function public.finish_contest_study_session(uuid, integer, timestamptz, jsonb, text) is
  'Finaliza sessão (status=completed), atualiza progresso, stats diárias e streak.';
