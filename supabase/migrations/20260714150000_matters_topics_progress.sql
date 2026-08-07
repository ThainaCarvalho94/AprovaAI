-- =============================================================================
-- Módulo Matérias (concurso ativo): Assunto + Progresso independentes por concurso
--
-- Hierarquia:
--   user_contests (Concurso)
--     → contest_subjects (Matéria)
--       → contest_topics (Assunto)  -- modelo "subjects" do produto
--         → subject_progress (Progresso)
--
-- Nota: public.subjects continua sendo o catálogo compartilhado.
-- =============================================================================

-- Dificuldade na matéria do concurso
do $$
begin
  if not exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'contest_subjects'
      and column_name = 'difficulty'
  ) then
    alter table public.contest_subjects
      add column difficulty text not null default 'medium'
        check (difficulty in ('easy', 'medium', 'hard'));
  end if;
end $$;

comment on column public.contest_subjects.difficulty is
  'Dificuldade percebida da matéria no concurso do usuário.';

-- -----------------------------------------------------------------------------
-- Assunto (topics) vinculado à matéria do concurso
-- -----------------------------------------------------------------------------

create table if not exists public.contest_topics (
  id uuid primary key default gen_random_uuid(),
  contest_subject_id uuid not null
    references public.contest_subjects (id) on delete cascade,
  catalog_topic_id uuid references public.topics (id) on delete set null,
  name text not null,
  description text,
  sort_order integer not null default 0,
  priority smallint not null default 3 check (priority between 1 and 5),
  difficulty text not null default 'medium'
    check (difficulty in ('easy', 'medium', 'hard')),
  weight numeric(5, 2) not null default 1 check (weight > 0),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (contest_subject_id, name)
);

comment on table public.contest_topics is
  'Assuntos de uma matéria do concurso do usuário (independentes por concurso).';

drop trigger if exists contest_topics_set_updated_at on public.contest_topics;
create trigger contest_topics_set_updated_at
before update on public.contest_topics
for each row execute function public.set_updated_at();

create index if not exists contest_topics_subject_idx
  on public.contest_topics (contest_subject_id, sort_order);

-- -----------------------------------------------------------------------------
-- Progresso do assunto (subject_progress)
-- subject_id = contest_topics.id (Assunto)
-- -----------------------------------------------------------------------------

create table if not exists public.subject_progress (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null
    references public.contest_topics (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  user_contest_id uuid not null
    references public.user_contests (id) on delete cascade,
  completion_percentage numeric(5, 2) not null default 0
    check (completion_percentage between 0 and 100),
  hours_studied numeric(10, 2) not null default 0 check (hours_studied >= 0),
  questions_answered integer not null default 0 check (questions_answered >= 0),
  correct_answers integer not null default 0 check (correct_answers >= 0),
  flashcards_count integer not null default 0 check (flashcards_count >= 0),
  last_review timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (subject_id, user_id)
);

comment on table public.subject_progress is
  'Progresso do usuário em um assunto, isolado por concurso.';
comment on column public.subject_progress.subject_id is
  'FK para contest_topics (Assunto), não para o catálogo public.subjects.';

drop trigger if exists subject_progress_set_updated_at on public.subject_progress;
create trigger subject_progress_set_updated_at
before update on public.subject_progress
for each row execute function public.set_updated_at();

create index if not exists subject_progress_user_contest_idx
  on public.subject_progress (user_id, user_contest_id);

create index if not exists subject_progress_subject_idx
  on public.subject_progress (subject_id);

-- -----------------------------------------------------------------------------
-- RLS
-- -----------------------------------------------------------------------------

alter table public.contest_topics enable row level security;
alter table public.subject_progress enable row level security;

drop policy if exists "contest_topics_all_own" on public.contest_topics;
create policy "contest_topics_all_own"
  on public.contest_topics for all to authenticated
  using (
    exists (
      select 1
      from public.contest_subjects cs
      join public.user_contests uc on uc.id = cs.user_contest_id
      where cs.id = contest_topics.contest_subject_id
        and uc.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1
      from public.contest_subjects cs
      join public.user_contests uc on uc.id = cs.user_contest_id
      where cs.id = contest_topics.contest_subject_id
        and uc.user_id = auth.uid()
    )
  );

drop policy if exists "subject_progress_all_own" on public.subject_progress;
create policy "subject_progress_all_own"
  on public.subject_progress for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- -----------------------------------------------------------------------------
-- Recalcula progresso agregado da matéria a partir dos assuntos
-- -----------------------------------------------------------------------------

create or replace function public.refresh_contest_subject_progress(p_contest_subject_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_avg numeric(5, 2);
begin
  select coalesce(avg(sp.completion_percentage), 0)
  into v_avg
  from public.contest_topics ct
  left join public.subject_progress sp on sp.subject_id = ct.id
  where ct.contest_subject_id = p_contest_subject_id;

  update public.contest_subjects
  set
    progress_percent = round(v_avg, 2),
    updated_at = timezone('utc', now())
  where id = p_contest_subject_id;
end;
$$;

create or replace function public.tg_refresh_contest_subject_progress()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_subject_id uuid;
begin
  if tg_op = 'DELETE' then
    select contest_subject_id into v_subject_id
    from public.contest_topics
    where id = old.subject_id;
  else
    select contest_subject_id into v_subject_id
    from public.contest_topics
    where id = new.subject_id;
  end if;

  if v_subject_id is not null then
    perform public.refresh_contest_subject_progress(v_subject_id);
  end if;

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

drop trigger if exists subject_progress_refresh_materia on public.subject_progress;
create trigger subject_progress_refresh_materia
after insert or update or delete on public.subject_progress
for each row execute function public.tg_refresh_contest_subject_progress();

-- -----------------------------------------------------------------------------
-- Garante assuntos a partir do catálogo (topics) e cria progresso inicial
-- -----------------------------------------------------------------------------

create or replace function public.ensure_contest_subject_topics(p_contest_subject_id uuid)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_cs public.contest_subjects;
  v_inserted integer := 0;
begin
  if v_uid is null then
    raise exception 'Usuário não autenticado.';
  end if;

  select cs.*
  into v_cs
  from public.contest_subjects cs
  join public.user_contests uc on uc.id = cs.user_contest_id
  where cs.id = p_contest_subject_id
    and uc.user_id = v_uid;

  if not found then
    raise exception 'Matéria não encontrada no concurso ativo.';
  end if;

  if v_cs.subject_id is not null then
    insert into public.contest_topics (
      contest_subject_id,
      catalog_topic_id,
      name,
      description,
      sort_order,
      priority,
      difficulty,
      weight
    )
    select
      v_cs.id,
      t.id,
      t.name,
      t.description,
      t.sort_order,
      v_cs.priority,
      v_cs.difficulty,
      v_cs.weight
    from public.topics t
    where t.subject_id = v_cs.subject_id
      and t.is_active
    on conflict (contest_subject_id, name) do nothing;

    get diagnostics v_inserted = row_count;
  end if;

  -- Se ainda não houver assuntos, cria um placeholder com o nome da matéria
  if not exists (
    select 1 from public.contest_topics where contest_subject_id = v_cs.id
  ) then
    insert into public.contest_topics (
      contest_subject_id, name, description, sort_order, priority, difficulty, weight
    )
    values (
      v_cs.id,
      'Introdução — ' || v_cs.name,
      'Assunto inicial gerado para acompanhar o progresso em ' || v_cs.name || '.',
      1,
      v_cs.priority,
      v_cs.difficulty,
      v_cs.weight
    );
    v_inserted := v_inserted + 1;
  end if;

  insert into public.subject_progress (
    subject_id,
    user_id,
    user_contest_id
  )
  select
    ct.id,
    v_uid,
    v_cs.user_contest_id
  from public.contest_topics ct
  where ct.contest_subject_id = v_cs.id
  on conflict (subject_id, user_id) do nothing;

  perform public.refresh_contest_subject_progress(v_cs.id);

  return v_inserted;
end;
$$;

grant execute on function public.ensure_contest_subject_topics(uuid) to authenticated;
grant execute on function public.refresh_contest_subject_progress(uuid) to authenticated;

-- Garante assuntos de todas as matérias habilitadas de um concurso
create or replace function public.ensure_contest_topics(p_user_contest_id uuid)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_total integer := 0;
  v_cs_id uuid;
  v_n integer;
begin
  if v_uid is null then
    raise exception 'Usuário não autenticado.';
  end if;

  if not exists (
    select 1 from public.user_contests
    where id = p_user_contest_id and user_id = v_uid
  ) then
    raise exception 'Concurso não encontrado.';
  end if;

  for v_cs_id in
    select id
    from public.contest_subjects
    where user_contest_id = p_user_contest_id
      and is_enabled
    order by sort_order, name
  loop
    v_n := public.ensure_contest_subject_topics(v_cs_id);
    v_total := v_total + coalesce(v_n, 0);
  end loop;

  return v_total;
end;
$$;

grant execute on function public.ensure_contest_topics(uuid) to authenticated;

-- -----------------------------------------------------------------------------
-- Atualiza start_studying_position / duplicate para copiar assuntos
-- -----------------------------------------------------------------------------

create or replace function public.start_studying_position(
  p_official_position_id uuid,
  p_set_active boolean default true
)
returns public.user_contests
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_position public.official_positions;
  v_contest public.official_contests;
  v_board_name text;
  v_prefs public.user_preferences;
  v_user_contest public.user_contests;
  v_minutes integer;
begin
  if v_uid is null then
    raise exception 'Não autenticado';
  end if;

  select * into v_position
  from public.official_positions
  where id = p_official_position_id and is_active;

  if not found then
    raise exception 'Cargo não encontrado';
  end if;

  select * into v_contest
  from public.official_contests
  where id = v_position.official_contest_id;

  select eb.name into v_board_name
  from public.exam_boards eb
  where eb.id = v_contest.exam_board_id;

  select * into v_prefs from public.user_preferences where user_id = v_uid;

  v_minutes := case coalesce(v_prefs.daily_hours, '2h')
    when '30min' then 30
    when '1h' then 60
    when '2h' then 120
    when '3h' then 180
    when '4h' then 240
    when '4h_plus' then 300
    else 120
  end;

  if p_set_active then
    update public.user_contests
    set is_active = false, updated_at = timezone('utc', now())
    where user_id = v_uid and is_active;
  end if;

  insert into public.user_contests (
    user_id,
    official_contest_id,
    official_position_id,
    name,
    position_name,
    organization,
    organization_acronym,
    exam_board_name,
    category,
    exam_date,
    is_active,
    daily_hours,
    days_per_week,
    weekly_hours,
    daily_goal_minutes,
    salary,
    education_level
  )
  values (
    v_uid,
    v_contest.id,
    v_position.id,
    coalesce(v_contest.short_name, v_contest.name),
    v_position.name,
    v_contest.organization,
    v_contest.organization_acronym,
    v_board_name,
    v_contest.category,
    v_contest.exam_date,
    p_set_active,
    coalesce(v_prefs.daily_hours, '2h'),
    coalesce(v_prefs.days_per_week, 5),
    (v_minutes / 60.0) * coalesce(v_prefs.days_per_week, 5),
    v_minutes,
    coalesce(v_position.salary, v_contest.salary_min),
    coalesce(v_position.education_level, v_contest.education_level)
  )
  returning * into v_user_contest;

  insert into public.contest_subjects (
    user_contest_id,
    official_subject_id,
    subject_id,
    name,
    weight,
    priority,
    estimated_questions,
    sort_order,
    difficulty
  )
  select
    v_user_contest.id,
    osw.official_subject_id,
    s.id,
    os.name,
    osw.weight,
    osw.priority,
    osw.estimated_questions,
    osw.sort_order,
    case
      when osw.priority >= 4 then 'hard'
      when osw.priority <= 2 then 'easy'
      else 'medium'
    end
  from public.official_subject_weights osw
  join public.official_subjects os on os.id = osw.official_subject_id
  left join public.subjects s on s.slug = os.slug
  where osw.official_position_id = v_position.id
  order by osw.sort_order, os.name;

  insert into public.contest_progress (user_contest_id)
  values (v_user_contest.id);

  insert into public.study_goals (
    user_id,
    user_contest_id,
    daily_study_minutes,
    weekly_study_minutes
  )
  values (
    v_uid,
    v_user_contest.id,
    v_minutes,
    v_minutes * coalesce(v_prefs.days_per_week, 5)
  );

  insert into public.study_plans (user_id, exam_id, title, user_contest_id)
  values (
    v_uid,
    null,
    'Plano inicial — ' || v_user_contest.position_name,
    v_user_contest.id
  );

  -- Popula assuntos + progresso inicial
  perform public.ensure_contest_topics(v_user_contest.id);

  update public.profiles
  set
    focus_exam = v_user_contest.position_name || ' — ' || coalesce(v_user_contest.organization_acronym, v_user_contest.organization),
    updated_at = timezone('utc', now())
  where id = v_uid;

  return v_user_contest;
end;
$$;

grant execute on function public.start_studying_position(uuid, boolean) to authenticated;

create or replace function public.duplicate_user_contest(p_user_contest_id uuid)
returns public.user_contests
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_src public.user_contests;
  v_new public.user_contests;
  r record;
  v_new_topic_id uuid;
begin
  if v_uid is null then
    raise exception 'Não autenticado';
  end if;

  select * into v_src
  from public.user_contests
  where id = p_user_contest_id and user_id = v_uid;

  if not found then
    raise exception 'Concurso não encontrado';
  end if;

  insert into public.user_contests (
    user_id, official_contest_id, official_position_id,
    name, position_name, organization, organization_acronym, exam_board_name,
    category, exam_date, status, is_active,
    daily_hours, days_per_week, weekly_hours, daily_goal_minutes,
    question_difficulty, salary, education_level, notes
  )
  values (
    v_uid, v_src.official_contest_id, v_src.official_position_id,
    v_src.name || ' (cópia)', v_src.position_name, v_src.organization,
    v_src.organization_acronym, v_src.exam_board_name,
    v_src.category, v_src.exam_date, 'ativo', false,
    v_src.daily_hours, v_src.days_per_week, v_src.weekly_hours, v_src.daily_goal_minutes,
    v_src.question_difficulty, v_src.salary, v_src.education_level, v_src.notes
  )
  returning * into v_new;

  insert into public.contest_subjects (
    user_contest_id, official_subject_id, subject_id, name,
    weight, priority, estimated_questions, is_enabled, sort_order, difficulty
  )
  select
    v_new.id, official_subject_id, subject_id, name,
    weight, priority, estimated_questions, is_enabled, sort_order, difficulty
  from public.contest_subjects
  where user_contest_id = v_src.id;

  for r in
    select
      ct.*,
      cs_dst.id as dst_contest_subject_id
    from public.contest_topics ct
    join public.contest_subjects cs_src on cs_src.id = ct.contest_subject_id
    join public.contest_subjects cs_dst
      on cs_dst.user_contest_id = v_new.id
     and cs_dst.name = cs_src.name
    where cs_src.user_contest_id = v_src.id
  loop
    insert into public.contest_topics (
      contest_subject_id, catalog_topic_id, name, description,
      sort_order, priority, difficulty, weight
    )
    values (
      r.dst_contest_subject_id, r.catalog_topic_id, r.name, r.description,
      r.sort_order, r.priority, r.difficulty, r.weight
    )
    returning id into v_new_topic_id;

    insert into public.subject_progress (
      subject_id, user_id, user_contest_id,
      completion_percentage, hours_studied, questions_answered,
      correct_answers, flashcards_count, last_review
    )
    select
      v_new_topic_id, v_uid, v_new.id,
      completion_percentage, hours_studied, questions_answered,
      correct_answers, flashcards_count, last_review
    from public.subject_progress
    where subject_id = r.id
      and user_id = v_uid;
  end loop;

  insert into public.contest_progress (user_contest_id)
  values (v_new.id);

  insert into public.study_goals (
    user_id, user_contest_id, daily_study_minutes, daily_questions, weekly_study_minutes
  )
  select
    v_uid, v_new.id, daily_study_minutes, daily_questions, weekly_study_minutes
  from public.study_goals
  where user_contest_id = v_src.id;

  return v_new;
end;
$$;

grant execute on function public.duplicate_user_contest(uuid) to authenticated;
