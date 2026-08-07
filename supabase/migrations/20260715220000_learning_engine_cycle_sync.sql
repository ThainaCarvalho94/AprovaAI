-- =============================================================================
-- Learning Engine cycle sync
-- Questões / Flashcards / Sessão alimentam contest_subtopic_progress +
-- subject_progress (mesma fonte do Mentor Inteligente).
-- =============================================================================

create or replace function public.apply_contest_learning_question_progress(
  p_user_id uuid,
  p_user_contest_id uuid,
  p_contest_topic_id uuid,
  p_contest_subtopic_id uuid,
  p_is_correct boolean
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_mastery_delta numeric(5, 2);
  v_contest_subject_id uuid;
begin
  if p_user_id is null or p_user_contest_id is null then
    return;
  end if;

  v_mastery_delta := case when coalesce(p_is_correct, false) then 2.5 else 0.5 end;

  if p_contest_topic_id is not null then
    insert into public.subject_progress (
      subject_id,
      user_id,
      user_contest_id,
      completion_percentage,
      hours_studied,
      questions_answered,
      correct_answers,
      last_review
    )
    values (
      p_contest_topic_id,
      p_user_id,
      p_user_contest_id,
      least(100, v_mastery_delta),
      0,
      1,
      case when coalesce(p_is_correct, false) then 1 else 0 end,
      timezone('utc', now())
    )
    on conflict (subject_id, user_id) do update
      set
        questions_answered =
          public.subject_progress.questions_answered + 1,
        correct_answers =
          public.subject_progress.correct_answers
          + case when coalesce(p_is_correct, false) then 1 else 0 end,
        completion_percentage = least(
          100,
          public.subject_progress.completion_percentage + v_mastery_delta
        ),
        last_review = timezone('utc', now()),
        updated_at = timezone('utc', now()),
        user_contest_id = coalesce(
          public.subject_progress.user_contest_id,
          excluded.user_contest_id
        );

    select ct.contest_subject_id
    into v_contest_subject_id
    from public.contest_topics ct
    where ct.id = p_contest_topic_id;

    if v_contest_subject_id is not null then
      perform public.refresh_contest_subject_progress(v_contest_subject_id);
    end if;
  end if;

  if p_contest_subtopic_id is not null then
    insert into public.contest_subtopic_progress (
      contest_subtopic_id,
      user_id,
      user_contest_id,
      mastery_percent,
      hours_studied,
      questions_answered,
      correct_answers,
      last_studied_at,
      status
    )
    values (
      p_contest_subtopic_id,
      p_user_id,
      p_user_contest_id,
      least(100, v_mastery_delta),
      0,
      1,
      case when coalesce(p_is_correct, false) then 1 else 0 end,
      timezone('utc', now()),
      'in_progress'
    )
    on conflict (contest_subtopic_id, user_id) do update
      set
        questions_answered =
          public.contest_subtopic_progress.questions_answered + 1,
        correct_answers =
          public.contest_subtopic_progress.correct_answers
          + case when coalesce(p_is_correct, false) then 1 else 0 end,
        mastery_percent = least(
          100,
          public.contest_subtopic_progress.mastery_percent + v_mastery_delta
        ),
        last_studied_at = timezone('utc', now()),
        updated_at = timezone('utc', now());
  end if;
end;
$$;

comment on function public.apply_contest_learning_question_progress(uuid, uuid, uuid, uuid, boolean) is
  'Incrementa questões/domínio no progresso do concurso (Learning Engine).';

create or replace function public.apply_contest_learning_flashcard_progress(
  p_user_id uuid,
  p_user_contest_id uuid,
  p_contest_topic_id uuid,
  p_contest_subtopic_id uuid,
  p_rating text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_mastery_delta numeric(5, 2);
  v_contest_subject_id uuid;
begin
  if p_user_id is null or p_user_contest_id is null then
    return;
  end if;

  v_mastery_delta := case
    when p_rating = 'easy' then 2.0
    when p_rating = 'good' then 1.5
    when p_rating = 'hard' then 0.8
    else 0.4
  end;

  if p_contest_topic_id is not null then
    insert into public.subject_progress (
      subject_id,
      user_id,
      user_contest_id,
      completion_percentage,
      hours_studied,
      flashcards_count,
      last_review
    )
    values (
      p_contest_topic_id,
      p_user_id,
      p_user_contest_id,
      least(100, v_mastery_delta),
      0,
      1,
      timezone('utc', now())
    )
    on conflict (subject_id, user_id) do update
      set
        flashcards_count = public.subject_progress.flashcards_count + 1,
        completion_percentage = least(
          100,
          public.subject_progress.completion_percentage + v_mastery_delta
        ),
        last_review = timezone('utc', now()),
        updated_at = timezone('utc', now()),
        user_contest_id = coalesce(
          public.subject_progress.user_contest_id,
          excluded.user_contest_id
        );

    select ct.contest_subject_id
    into v_contest_subject_id
    from public.contest_topics ct
    where ct.id = p_contest_topic_id;

    if v_contest_subject_id is not null then
      perform public.refresh_contest_subject_progress(v_contest_subject_id);
    end if;
  end if;

  if p_contest_subtopic_id is not null then
    insert into public.contest_subtopic_progress (
      contest_subtopic_id,
      user_id,
      user_contest_id,
      mastery_percent,
      hours_studied,
      flashcards_reviewed,
      last_studied_at,
      status
    )
    values (
      p_contest_subtopic_id,
      p_user_id,
      p_user_contest_id,
      least(100, v_mastery_delta),
      0,
      1,
      timezone('utc', now()),
      'in_progress'
    )
    on conflict (contest_subtopic_id, user_id) do update
      set
        flashcards_reviewed =
          public.contest_subtopic_progress.flashcards_reviewed + 1,
        mastery_percent = least(
          100,
          public.contest_subtopic_progress.mastery_percent + v_mastery_delta
        ),
        last_studied_at = timezone('utc', now()),
        updated_at = timezone('utc', now());
  end if;
end;
$$;

comment on function public.apply_contest_learning_flashcard_progress(uuid, uuid, uuid, uuid, text) is
  'Incrementa revisões/domínio no progresso do concurso (Learning Engine).';

-- -----------------------------------------------------------------------------
-- submit_question_attempt — com contexto do concurso ativo
-- -----------------------------------------------------------------------------

drop function if exists public.submit_question_attempt(uuid, uuid, uuid, integer);

create or replace function public.submit_question_attempt(
  p_question_id uuid,
  p_selected_option_id uuid,
  p_practice_session_id uuid default null,
  p_time_spent_seconds integer default null,
  p_user_contest_id uuid default null,
  p_contest_topic_id uuid default null,
  p_contest_subtopic_id uuid default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_question public.questions;
  v_selected public.question_options;
  v_correct_option_id uuid;
  v_is_correct boolean;
  v_attempt public.question_attempts;
  v_session public.practice_sessions;
  v_timezone text;
  v_today date;
  v_last_study date;
  v_streak integer;
  v_best integer;
begin
  if v_user_id is null then
    raise exception 'Usuário não autenticado.';
  end if;

  if p_question_id is null then
    raise exception 'Informe a questão.';
  end if;

  if p_selected_option_id is null then
    raise exception 'Informe a alternativa selecionada.';
  end if;

  select *
  into v_question
  from public.questions q
  where q.id = p_question_id
    and q.is_active
  for share;

  if not found then
    raise exception 'Questão não encontrada.';
  end if;

  select *
  into v_selected
  from public.question_options o
  where o.id = p_selected_option_id
    and o.question_id = p_question_id;

  if not found then
    raise exception 'Alternativa inválida para esta questão.';
  end if;

  select o.id
  into v_correct_option_id
  from public.question_options o
  where o.question_id = p_question_id
    and o.is_correct
  limit 1;

  v_is_correct := coalesce(v_selected.is_correct, false);

  if p_practice_session_id is not null then
    select *
    into v_session
    from public.practice_sessions ps
    where ps.id = p_practice_session_id
      and ps.user_id = v_user_id
    for update;

    if not found then
      raise exception 'Sessão de prática não encontrada.';
    end if;

    if v_session.finished_at is not null then
      raise exception 'Esta sessão de prática já foi finalizada.';
    end if;
  end if;

  insert into public.question_attempts (
    user_id,
    question_id,
    practice_session_id,
    selected_option_id,
    is_correct,
    time_spent_seconds
  )
  values (
    v_user_id,
    p_question_id,
    p_practice_session_id,
    p_selected_option_id,
    v_is_correct,
    case
      when p_time_spent_seconds is null then null
      else greatest(p_time_spent_seconds, 0)
    end
  )
  returning * into v_attempt;

  if p_practice_session_id is not null then
    update public.practice_sessions ps
    set
      correct_count = ps.correct_count + case when v_is_correct then 1 else 0 end,
      wrong_count = ps.wrong_count + case when v_is_correct then 0 else 1 end,
      total_questions = greatest(
        ps.total_questions,
        ps.correct_count + ps.wrong_count + ps.skipped_count + 1
      )
    where ps.id = p_practice_session_id
    returning * into v_session;
  end if;

  select coalesce(nullif(trim(p.timezone), ''), 'America/Sao_Paulo')
  into v_timezone
  from public.profiles p
  where p.id = v_user_id;

  v_today := (timezone(v_timezone, now()))::date;

  insert into public.user_daily_stats (
    user_id,
    day,
    questions_answered,
    questions_correct
  )
  values (
    v_user_id,
    v_today,
    1,
    case when v_is_correct then 1 else 0 end
  )
  on conflict (user_id, day) do update
    set
      questions_answered =
        public.user_daily_stats.questions_answered + excluded.questions_answered,
      questions_correct =
        public.user_daily_stats.questions_correct + excluded.questions_correct,
      updated_at = timezone('utc', now());

  select p.last_study_date, p.streak_current, p.streak_best
  into v_last_study, v_streak, v_best
  from public.profiles p
  where p.id = v_user_id
  for update;

  if v_last_study is distinct from v_today then
    if v_last_study = v_today - 1 then
      v_streak := coalesce(v_streak, 0) + 1;
    else
      v_streak := 1;
    end if;

    v_best := greatest(coalesce(v_best, 0), v_streak);

    update public.profiles
    set
      last_study_date = v_today,
      streak_current = v_streak,
      streak_best = v_best
    where id = v_user_id;
  end if;

  update public.user_subjects us
  set last_studied_at = timezone('utc', now())
  where us.user_id = v_user_id
    and us.subject_id = v_question.subject_id;

  if v_question.topic_id is not null then
    insert into public.user_topic_progress (user_id, topic_id, mastery_percent)
    values (
      v_user_id,
      v_question.topic_id,
      case when v_is_correct then 100 else 0 end
    )
    on conflict (user_id, topic_id) do update
      set
        mastery_percent = least(
          100,
          greatest(
            0,
            round(
              (
                coalesce(public.user_topic_progress.mastery_percent, 0) * 0.7
                + (case when v_is_correct then 100 else 0 end) * 0.3
              )::numeric,
              2
            )
          )
        ),
        updated_at = timezone('utc', now());
  end if;

  perform public.apply_contest_learning_question_progress(
    v_user_id,
    p_user_contest_id,
    p_contest_topic_id,
    p_contest_subtopic_id,
    v_is_correct
  );

  return jsonb_build_object(
    'attemptId', v_attempt.id,
    'questionId', v_attempt.question_id,
    'selectedOptionId', v_attempt.selected_option_id,
    'correctOptionId', v_correct_option_id,
    'isCorrect', v_is_correct,
    'explanation', v_question.explanation,
    'answeredAt', v_attempt.answered_at,
    'session', case
      when v_session.id is null then null
      else jsonb_build_object(
        'id', v_session.id,
        'correctCount', v_session.correct_count,
        'wrongCount', v_session.wrong_count,
        'skippedCount', v_session.skipped_count,
        'totalQuestions', v_session.total_questions,
        'finishedAt', v_session.finished_at
      )
    end
  );
end;
$$;

comment on function public.submit_question_attempt(uuid, uuid, uuid, integer, uuid, uuid, uuid) is
  'Registra resposta, stats do dia, streak e progresso do concurso (Learning Engine).';

revoke all on function public.submit_question_attempt(uuid, uuid, uuid, integer, uuid, uuid, uuid) from public;
grant execute on function public.submit_question_attempt(uuid, uuid, uuid, integer, uuid, uuid, uuid) to authenticated;

-- -----------------------------------------------------------------------------
-- review_flashcard — com contexto do concurso ativo
-- -----------------------------------------------------------------------------

drop function if exists public.review_flashcard(uuid, public.flashcard_rating);

create or replace function public.review_flashcard(
  p_flashcard_id uuid,
  p_rating public.flashcard_rating,
  p_user_contest_id uuid default null,
  p_contest_topic_id uuid default null,
  p_contest_subtopic_id uuid default null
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
  v_resolved_contest_id uuid := p_user_contest_id;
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

  if v_resolved_contest_id is null then
    select d.user_contest_id
    into v_resolved_contest_id
    from public.flashcards f
    join public.flashcard_decks d on d.id = f.deck_id
    where f.id = p_flashcard_id;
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

  perform public.apply_contest_learning_flashcard_progress(
    v_user_id,
    v_resolved_contest_id,
    p_contest_topic_id,
    p_contest_subtopic_id,
    p_rating::text
  );

  return v_progress;
end;
$$;

comment on function public.review_flashcard(uuid, public.flashcard_rating, uuid, uuid, uuid) is
  'SM-2 + stats do dia + progresso do concurso (Learning Engine).';

revoke all on function public.review_flashcard(uuid, public.flashcard_rating, uuid, uuid, uuid) from public;
grant execute on function public.review_flashcard(uuid, public.flashcard_rating, uuid, uuid, uuid) to authenticated;

grant execute on function public.apply_contest_learning_question_progress(uuid, uuid, uuid, uuid, boolean)
  to authenticated;
grant execute on function public.apply_contest_learning_flashcard_progress(uuid, uuid, uuid, uuid, text)
  to authenticated;
