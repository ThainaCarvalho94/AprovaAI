-- =============================================================================
-- Finalizar sessão de estudos: grava study_sessions, agrega user_daily_stats,
-- atualiza last_studied_at e streak do perfil.
-- =============================================================================

create or replace function public.finish_study_session(
  p_subject_id uuid,
  p_duration_seconds integer,
  p_started_at timestamptz,
  p_topic_id uuid default null,
  p_title text default null,
  p_kind public.study_session_kind default 'pomodoro'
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
  v_title text := nullif(trim(p_title), '');
begin
  if v_user_id is null then
    raise exception 'Usuário não autenticado.';
  end if;

  if p_subject_id is null then
    raise exception 'Informe a matéria.';
  end if;

  if p_duration_seconds is null or p_duration_seconds < 1 then
    raise exception 'A sessão precisa ter pelo menos 1 segundo.';
  end if;

  if p_started_at is null then
    raise exception 'Informe o horário de início.';
  end if;

  if not exists (
    select 1
    from public.user_subjects us
    where us.user_id = v_user_id
      and us.subject_id = p_subject_id
  ) then
    raise exception 'Matéria não encontrada nos seus estudos.';
  end if;

  if p_topic_id is not null and not exists (
    select 1
    from public.topics t
    where t.id = p_topic_id
      and t.subject_id = p_subject_id
  ) then
    raise exception 'Assunto inválido para a matéria selecionada.';
  end if;

  select coalesce(nullif(trim(p.timezone), ''), 'America/Sao_Paulo')
  into v_timezone
  from public.profiles p
  where p.id = v_user_id;

  v_today := (timezone(v_timezone, now()))::date;
  v_yesterday := v_today - 1;

  insert into public.study_sessions (
    user_id,
    subject_id,
    topic_id,
    kind,
    title,
    duration_seconds,
    started_at,
    ended_at
  )
  values (
    v_user_id,
    p_subject_id,
    p_topic_id,
    coalesce(p_kind, 'pomodoro'::public.study_session_kind),
    v_title,
    p_duration_seconds,
    p_started_at,
    timezone('utc', now())
  )
  returning * into v_session;

  insert into public.user_daily_stats (user_id, day, study_seconds)
  values (v_user_id, v_today, p_duration_seconds)
  on conflict (user_id, day) do update
    set study_seconds = public.user_daily_stats.study_seconds + excluded.study_seconds,
        updated_at = timezone('utc', now());

  update public.user_subjects us
  set last_studied_at = timezone('utc', now())
  where us.user_id = v_user_id
    and us.subject_id = p_subject_id;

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

  return v_session;
end;
$$;

comment on function public.finish_study_session(uuid, integer, timestamptz, uuid, text, public.study_session_kind) is
  'Finaliza uma sessão de estudo: grava duração, atualiza estatísticas do dia, last_studied_at e streak.';

revoke all on function public.finish_study_session(uuid, integer, timestamptz, uuid, text, public.study_session_kind) from public;
grant execute on function public.finish_study_session(uuid, integer, timestamptz, uuid, text, public.study_session_kind) to authenticated;
