-- =============================================================================
-- Ao finalizar sessão com assunto: marca o tópico e recalcula
-- topics_done / progress_percent em user_subjects (Continuar estudando).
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
  v_topics_total integer := 0;
  v_topics_done integer := 0;
  v_progress numeric(5, 2) := 0;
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

  -- Assunto estudado: marca como concluído no progresso do usuário.
  if p_topic_id is not null then
    insert into public.user_topic_progress (
      user_id,
      topic_id,
      is_done,
      mastery_percent,
      completed_at
    )
    values (
      v_user_id,
      p_topic_id,
      true,
      100,
      timezone('utc', now())
    )
    on conflict (user_id, topic_id) do update
      set
        is_done = true,
        mastery_percent = 100,
        completed_at = coalesce(
          public.user_topic_progress.completed_at,
          timezone('utc', now())
        ),
        updated_at = timezone('utc', now());
  end if;

  select count(*)::integer
  into v_topics_total
  from public.topics t
  where t.subject_id = p_subject_id
    and t.is_active;

  if v_topics_total > 0 then
    select count(*)::integer
    into v_topics_done
    from public.user_topic_progress utp
    join public.topics t on t.id = utp.topic_id
    where utp.user_id = v_user_id
      and t.subject_id = p_subject_id
      and t.is_active
      and utp.is_done;

    v_progress := round((v_topics_done::numeric / v_topics_total::numeric) * 100, 2);

    update public.user_subjects us
    set
      last_studied_at = timezone('utc', now()),
      topics_done = v_topics_done,
      progress_percent = least(100, greatest(0, v_progress))
    where us.user_id = v_user_id
      and us.subject_id = p_subject_id;
  else
    -- Sem assuntos no catálogo: avança o % com base no tempo da sessão.
    update public.user_subjects us
    set
      last_studied_at = timezone('utc', now()),
      progress_percent = least(
        100,
        us.progress_percent + least(15, greatest(1, round(p_duration_seconds::numeric / 60.0, 2)))
      )
    where us.user_id = v_user_id
      and us.subject_id = p_subject_id;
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

  return v_session;
end;
$$;

comment on function public.finish_study_session(uuid, integer, timestamptz, uuid, text, public.study_session_kind) is
  'Finaliza sessão: grava duração, stats do dia, progresso da matéria/assunto e streak.';

-- Backfill: sessões já gravadas com assunto passam a refletir no progresso.
insert into public.user_topic_progress (user_id, topic_id, is_done, mastery_percent, completed_at)
select distinct
  ss.user_id,
  ss.topic_id,
  true,
  100,
  coalesce(ss.ended_at, ss.started_at)
from public.study_sessions ss
where ss.topic_id is not null
on conflict (user_id, topic_id) do update
  set
    is_done = true,
    mastery_percent = 100,
    completed_at = coalesce(
      public.user_topic_progress.completed_at,
      excluded.completed_at
    );

update public.user_subjects us
set
  topics_done = sub.topics_done,
  progress_percent = sub.progress_percent
from (
  select
    us2.id as user_subject_id,
    coalesce(done.cnt, 0) as topics_done,
    case
      when total.cnt > 0 then round((coalesce(done.cnt, 0)::numeric / total.cnt::numeric) * 100, 2)
      else us2.progress_percent
    end as progress_percent
  from public.user_subjects us2
  left join lateral (
    select count(*)::integer as cnt
    from public.topics t
    where t.subject_id = us2.subject_id
      and t.is_active
  ) total on true
  left join lateral (
    select count(*)::integer as cnt
    from public.user_topic_progress utp
    join public.topics t on t.id = utp.topic_id
    where utp.user_id = us2.user_id
      and t.subject_id = us2.subject_id
      and t.is_active
      and utp.is_done
  ) done on true
) sub
where us.id = sub.user_subject_id;