-- =============================================================================
-- Integração Base Oficial → concurso do usuário
--
-- Ao "Começar a estudar" (e ensure_*), copia para o concurso:
--   Matérias → Assuntos → Subassuntos → Objetivos
-- Sem mutar o catálogo oficial. Progresso permanece só do usuário (por concurso).
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1) Ponte Assunto do concurso ↔ Assunto oficial
-- -----------------------------------------------------------------------------

do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public'
      and table_name = 'contest_topics'
      and column_name = 'official_topic_id'
  ) then
    alter table public.contest_topics
      add column official_topic_id uuid
        references public.official_topics (id) on delete set null;
  end if;
end $$;

comment on column public.contest_topics.official_topic_id is
  'Referência à origem na Base Oficial (não é progresso; o assunto é cópia do concurso).';

create index if not exists contest_topics_official_topic_idx
  on public.contest_topics (official_topic_id)
  where official_topic_id is not null;

-- -----------------------------------------------------------------------------
-- 2) Subassuntos do concurso (cópia)
-- -----------------------------------------------------------------------------

create table if not exists public.contest_subtopics (
  id uuid primary key default gen_random_uuid(),
  contest_topic_id uuid not null
    references public.contest_topics (id) on delete cascade,
  official_subtopic_id uuid
    references public.official_subtopics (id) on delete set null,
  name text not null,
  description text,
  sort_order integer not null default 0,
  difficulty text not null default 'medium'
    check (difficulty in ('easy', 'medium', 'hard')),
  estimated_minutes integer
    check (estimated_minutes is null or estimated_minutes > 0),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (contest_topic_id, name)
);

comment on table public.contest_subtopics is
  'Subassuntos copiados para o concurso do usuário (independentes da Base Oficial).';

drop trigger if exists contest_subtopics_set_updated_at on public.contest_subtopics;
create trigger contest_subtopics_set_updated_at
before update on public.contest_subtopics
for each row execute function public.set_updated_at();

create index if not exists contest_subtopics_topic_idx
  on public.contest_subtopics (contest_topic_id, sort_order);

create index if not exists contest_subtopics_official_idx
  on public.contest_subtopics (official_subtopic_id)
  where official_subtopic_id is not null;

-- -----------------------------------------------------------------------------
-- 3) Objetivos de aprendizagem do concurso (cópia)
-- -----------------------------------------------------------------------------

create table if not exists public.contest_learning_objectives (
  id uuid primary key default gen_random_uuid(),
  contest_subtopic_id uuid not null
    references public.contest_subtopics (id) on delete cascade,
  official_learning_objective_id uuid
    references public.learning_objectives (id) on delete set null,
  code text,
  title text not null,
  description text,
  bloom_level smallint
    check (bloom_level is null or bloom_level between 1 and 6),
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (contest_subtopic_id, title)
);

comment on table public.contest_learning_objectives is
  'Objetivos copiados para o subassunto do concurso do usuário.';

drop trigger if exists contest_learning_objectives_set_updated_at
  on public.contest_learning_objectives;
create trigger contest_learning_objectives_set_updated_at
before update on public.contest_learning_objectives
for each row execute function public.set_updated_at();

create index if not exists contest_learning_objectives_subtopic_idx
  on public.contest_learning_objectives (contest_subtopic_id, sort_order);

-- -----------------------------------------------------------------------------
-- 4) Progresso do usuário por subassunto do concurso
-- -----------------------------------------------------------------------------

do $$
begin
  if not exists (select 1 from pg_type where typname = 'contest_progress_status') then
    create type public.contest_progress_status as enum (
      'not_started',
      'in_progress',
      'completed',
      'mastered'
    );
  end if;
end $$;

create table if not exists public.contest_subtopic_progress (
  id uuid primary key default gen_random_uuid(),
  contest_subtopic_id uuid not null
    references public.contest_subtopics (id) on delete cascade,
  user_id uuid not null
    references public.profiles (id) on delete cascade,
  user_contest_id uuid not null
    references public.user_contests (id) on delete cascade,
  status public.contest_progress_status not null default 'not_started',
  mastery_percent numeric(5, 2) not null default 0
    check (mastery_percent between 0 and 100),
  hours_studied numeric(10, 2) not null default 0
    check (hours_studied >= 0),
  questions_answered integer not null default 0
    check (questions_answered >= 0),
  correct_answers integer not null default 0
    check (correct_answers >= 0),
  flashcards_reviewed integer not null default 0
    check (flashcards_reviewed >= 0),
  objectives_completed integer not null default 0
    check (objectives_completed >= 0),
  last_studied_at timestamptz,
  completed_at timestamptz,
  notes text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (contest_subtopic_id, user_id),
  constraint contest_subtopic_progress_correct_chk check (
    correct_answers <= questions_answered
  )
);

comment on table public.contest_subtopic_progress is
  'Progresso privado do usuário em um subassunto do concurso (nunca no catálogo oficial).';

drop trigger if exists contest_subtopic_progress_set_updated_at
  on public.contest_subtopic_progress;
create trigger contest_subtopic_progress_set_updated_at
before update on public.contest_subtopic_progress
for each row execute function public.set_updated_at();

create or replace function public.tg_contest_subtopic_progress_status()
returns trigger
language plpgsql
as $$
begin
  if new.mastery_percent >= 100 then
    new.status := 'mastered';
    new.completed_at := coalesce(new.completed_at, timezone('utc', now()));
  elsif new.mastery_percent >= 80 then
    new.status := 'completed';
    new.completed_at := coalesce(new.completed_at, timezone('utc', now()));
  elsif new.mastery_percent > 0
        or new.hours_studied > 0
        or new.questions_answered > 0
        or new.flashcards_reviewed > 0
        or new.objectives_completed > 0 then
    new.status := 'in_progress';
    new.completed_at := null;
  else
    new.status := 'not_started';
    new.completed_at := null;
  end if;
  return new;
end;
$$;

drop trigger if exists contest_subtopic_progress_derive_status
  on public.contest_subtopic_progress;
create trigger contest_subtopic_progress_derive_status
before insert or update of
  mastery_percent,
  hours_studied,
  questions_answered,
  flashcards_reviewed,
  objectives_completed,
  status
on public.contest_subtopic_progress
for each row execute function public.tg_contest_subtopic_progress_status();

create index if not exists contest_subtopic_progress_user_contest_idx
  on public.contest_subtopic_progress (user_id, user_contest_id);

create index if not exists contest_subtopic_progress_subtopic_idx
  on public.contest_subtopic_progress (contest_subtopic_id);

-- -----------------------------------------------------------------------------
-- 5) RLS
-- -----------------------------------------------------------------------------

alter table public.contest_subtopics enable row level security;
alter table public.contest_learning_objectives enable row level security;
alter table public.contest_subtopic_progress enable row level security;

drop policy if exists "contest_subtopics_all_own" on public.contest_subtopics;
create policy "contest_subtopics_all_own"
  on public.contest_subtopics for all to authenticated
  using (
    exists (
      select 1
      from public.contest_topics ct
      join public.contest_subjects cs on cs.id = ct.contest_subject_id
      join public.user_contests uc on uc.id = cs.user_contest_id
      where ct.id = contest_subtopics.contest_topic_id
        and uc.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1
      from public.contest_topics ct
      join public.contest_subjects cs on cs.id = ct.contest_subject_id
      join public.user_contests uc on uc.id = cs.user_contest_id
      where ct.id = contest_subtopics.contest_topic_id
        and uc.user_id = auth.uid()
    )
  );

drop policy if exists "contest_learning_objectives_all_own"
  on public.contest_learning_objectives;
create policy "contest_learning_objectives_all_own"
  on public.contest_learning_objectives for all to authenticated
  using (
    exists (
      select 1
      from public.contest_subtopics cst
      join public.contest_topics ct on ct.id = cst.contest_topic_id
      join public.contest_subjects cs on cs.id = ct.contest_subject_id
      join public.user_contests uc on uc.id = cs.user_contest_id
      where cst.id = contest_learning_objectives.contest_subtopic_id
        and uc.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1
      from public.contest_subtopics cst
      join public.contest_topics ct on ct.id = cst.contest_topic_id
      join public.contest_subjects cs on cs.id = ct.contest_subject_id
      join public.user_contests uc on uc.id = cs.user_contest_id
      where cst.id = contest_learning_objectives.contest_subtopic_id
        and uc.user_id = auth.uid()
    )
  );

drop policy if exists "contest_subtopic_progress_all_own"
  on public.contest_subtopic_progress;
create policy "contest_subtopic_progress_all_own"
  on public.contest_subtopic_progress for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- -----------------------------------------------------------------------------
-- 6) Cópia da árvore oficial → cópias do concurso (idempotente)
-- -----------------------------------------------------------------------------

create or replace function public.copy_official_tree_for_contest_subject(
  p_contest_subject_id uuid
)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_cs public.contest_subjects;
  v_topic record;
  v_contest_topic_id uuid;
  v_sub record;
  v_contest_subtopic_id uuid;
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
    raise exception 'Matéria não encontrada no concurso do usuário.';
  end if;

  if v_cs.official_subject_id is null then
    return 0;
  end if;

  for v_topic in
    select
      ot.id,
      ot.name,
      ot.description,
      ot.sort_order
    from public.official_topics ot
    where ot.official_subject_id = v_cs.official_subject_id
      and ot.is_active
    order by ot.sort_order, ot.name
  loop
    insert into public.contest_topics (
      contest_subject_id,
      official_topic_id,
      name,
      description,
      sort_order,
      priority,
      difficulty,
      weight
    )
    values (
      v_cs.id,
      v_topic.id,
      v_topic.name,
      v_topic.description,
      v_topic.sort_order,
      v_cs.priority,
      v_cs.difficulty,
      v_cs.weight
    )
    on conflict (contest_subject_id, name) do update
      set
        official_topic_id = coalesce(
          contest_topics.official_topic_id,
          excluded.official_topic_id
        ),
        description = coalesce(contest_topics.description, excluded.description),
        sort_order = excluded.sort_order
    returning id into v_contest_topic_id;

    v_inserted := v_inserted + 1;

    for v_sub in
      select
        os.id,
        os.name,
        os.description,
        os.sort_order,
        os.difficulty::text as difficulty,
        os.estimated_minutes
      from public.official_subtopics os
      where os.official_topic_id = v_topic.id
        and os.is_active
      order by os.sort_order, os.name
    loop
      insert into public.contest_subtopics (
        contest_topic_id,
        official_subtopic_id,
        name,
        description,
        sort_order,
        difficulty,
        estimated_minutes
      )
      values (
        v_contest_topic_id,
        v_sub.id,
        v_sub.name,
        v_sub.description,
        v_sub.sort_order,
        case
          when v_sub.difficulty in ('easy', 'medium', 'hard') then v_sub.difficulty
          else 'medium'
        end,
        v_sub.estimated_minutes
      )
      on conflict (contest_topic_id, name) do update
        set
          official_subtopic_id = coalesce(
            contest_subtopics.official_subtopic_id,
            excluded.official_subtopic_id
          ),
          description = coalesce(contest_subtopics.description, excluded.description),
          sort_order = excluded.sort_order,
          difficulty = excluded.difficulty,
          estimated_minutes = coalesce(
            contest_subtopics.estimated_minutes,
            excluded.estimated_minutes
          )
      returning id into v_contest_subtopic_id;

      insert into public.contest_learning_objectives (
        contest_subtopic_id,
        official_learning_objective_id,
        code,
        title,
        description,
        bloom_level,
        sort_order
      )
      select
        v_contest_subtopic_id,
        lo.id,
        lo.code,
        lo.title,
        lo.description,
        lo.bloom_level,
        lo.sort_order
      from public.learning_objectives lo
      where lo.official_subtopic_id = v_sub.id
        and lo.is_active
      on conflict (contest_subtopic_id, title) do update
        set
          official_learning_objective_id = coalesce(
            contest_learning_objectives.official_learning_objective_id,
            excluded.official_learning_objective_id
          ),
          code = coalesce(contest_learning_objectives.code, excluded.code),
          description = coalesce(
            contest_learning_objectives.description,
            excluded.description
          ),
          bloom_level = coalesce(
            contest_learning_objectives.bloom_level,
            excluded.bloom_level
          ),
          sort_order = excluded.sort_order;

      insert into public.contest_subtopic_progress (
        contest_subtopic_id,
        user_id,
        user_contest_id
      )
      values (v_contest_subtopic_id, v_uid, v_cs.user_contest_id)
      on conflict (contest_subtopic_id, user_id) do nothing;
    end loop;
  end loop;

  return v_inserted;
end;
$$;

comment on function public.copy_official_tree_for_contest_subject(uuid) is
  'Copia Assuntos/Subassuntos/Objetivos oficiais para a matéria do concurso (sem alterar o catálogo).';

grant execute on function public.copy_official_tree_for_contest_subject(uuid) to authenticated;

-- -----------------------------------------------------------------------------
-- 7) ensure_contest_subject_topics: Base Oficial primeiro, legado depois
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
  v_from_official integer := 0;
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

  -- Preferência: Base Oficial (matéria → assunto → subassunto → objetivos)
  v_from_official := public.copy_official_tree_for_contest_subject(v_cs.id);
  v_inserted := v_inserted + coalesce(v_from_official, 0);

  -- Fallback legado: public.topics via subject_id
  if v_cs.subject_id is not null
     and not exists (
       select 1 from public.contest_topics where contest_subject_id = v_cs.id
     )
  then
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

  -- Placeholder se ainda não houver assuntos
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

  -- Progresso por Assunto (cópia do usuário — nunca no catálogo)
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

  -- Progresso por Subassunto já criado em copy_*; garante leftovers
  insert into public.contest_subtopic_progress (
    contest_subtopic_id,
    user_id,
    user_contest_id
  )
  select
    cst.id,
    v_uid,
    v_cs.user_contest_id
  from public.contest_subtopics cst
  join public.contest_topics ct on ct.id = cst.contest_topic_id
  where ct.contest_subject_id = v_cs.id
  on conflict (contest_subtopic_id, user_id) do nothing;

  perform public.refresh_contest_subject_progress(v_cs.id);

  return v_inserted;
end;
$$;

grant execute on function public.ensure_contest_subject_topics(uuid) to authenticated;

-- -----------------------------------------------------------------------------
-- 8) start_studying_position: já chama ensure_contest_topics (agora com Base Oficial)
--     Atualiza também study_goals contest-aware e usa catalog_subject_id oficial.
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

  -- Matérias: cópia a partir dos pesos do cargo (não altera official_subjects)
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
    coalesce(os.catalog_subject_id, s.id),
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

  -- Popula Assuntos + Subassuntos + Objetivos + progresso inicial do usuário
  perform public.ensure_contest_topics(v_user_contest.id);

  update public.profiles
  set
    focus_exam = v_user_contest.position_name || ' — ' || coalesce(
      v_user_contest.organization_acronym,
      v_user_contest.organization
    ),
    updated_at = timezone('utc', now())
  where id = v_uid;

  return v_user_contest;
end;
$$;

grant execute on function public.start_studying_position(uuid, boolean) to authenticated;

-- -----------------------------------------------------------------------------
-- 9) duplicate_user_contest: inclui subassuntos, objetivos e progresso
-- -----------------------------------------------------------------------------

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
  v_sub record;
  v_new_subtopic_id uuid;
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
      contest_subject_id, catalog_topic_id, official_topic_id, name, description,
      sort_order, priority, difficulty, weight
    )
    values (
      r.dst_contest_subject_id, r.catalog_topic_id, r.official_topic_id, r.name, r.description,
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

    for v_sub in
      select *
      from public.contest_subtopics
      where contest_topic_id = r.id
      order by sort_order, name
    loop
      insert into public.contest_subtopics (
        contest_topic_id, official_subtopic_id, name, description,
        sort_order, difficulty, estimated_minutes
      )
      values (
        v_new_topic_id, v_sub.official_subtopic_id, v_sub.name, v_sub.description,
        v_sub.sort_order, v_sub.difficulty, v_sub.estimated_minutes
      )
      returning id into v_new_subtopic_id;

      insert into public.contest_learning_objectives (
        contest_subtopic_id, official_learning_objective_id,
        code, title, description, bloom_level, sort_order
      )
      select
        v_new_subtopic_id, official_learning_objective_id,
        code, title, description, bloom_level, sort_order
      from public.contest_learning_objectives
      where contest_subtopic_id = v_sub.id;

      insert into public.contest_subtopic_progress (
        contest_subtopic_id, user_id, user_contest_id,
        status, mastery_percent, hours_studied, questions_answered,
        correct_answers, flashcards_reviewed, objectives_completed,
        last_studied_at, completed_at, notes, metadata
      )
      select
        v_new_subtopic_id, v_uid, v_new.id,
        status, mastery_percent, hours_studied, questions_answered,
        correct_answers, flashcards_reviewed, objectives_completed,
        last_studied_at, completed_at, notes, metadata
      from public.contest_subtopic_progress
      where contest_subtopic_id = v_sub.id
        and user_id = v_uid;
    end loop;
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

-- start_practice_session: associa ao concurso ativo quando possível
create or replace function public.start_practice_session(
  p_subject_id uuid default null,
  p_topic_id uuid default null,
  p_title text default null,
  p_total_questions integer default 0
)
returns public.practice_sessions
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_row public.practice_sessions;
  v_active_contest_id uuid;
begin
  if v_user_id is null then
    raise exception 'Usuário não autenticado.';
  end if;

  select id into v_active_contest_id
  from public.user_contests
  where user_id = v_user_id and is_active
  limit 1;

  insert into public.practice_sessions (
    user_id,
    subject_id,
    topic_id,
    title,
    total_questions,
    user_contest_id
  )
  values (
    v_user_id,
    p_subject_id,
    p_topic_id,
    nullif(trim(coalesce(p_title, '')), ''),
    greatest(coalesce(p_total_questions, 0), 0),
    v_active_contest_id
  )
  returning * into v_row;

  return v_row;
end;
$$;

grant execute on function public.start_practice_session(uuid, uuid, text, integer) to authenticated;
