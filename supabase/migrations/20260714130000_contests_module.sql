-- =============================================================================
-- Multi-concurso: preferências, catálogo oficial, concursos do usuário
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Enums
-- -----------------------------------------------------------------------------

create type public.contest_category as enum (
  'tribunais',
  'fiscal',
  'policial',
  'bancario',
  'controle',
  'administrativo',
  'militar',
  'saude',
  'educacao',
  'empresas_publicas',
  'prefeituras',
  'universidades'
);

create type public.contest_status as enum (
  'previsto',
  'edital_publicado',
  'inscricoes_abertas',
  'inscricoes_encerradas',
  'provas',
  'resultado',
  'arquivado'
);

create type public.education_level as enum (
  'fundamental',
  'medio',
  'tecnico',
  'superior'
);

create type public.experience_level as enum (
  'nunca_estudei',
  'iniciante',
  'intermediario',
  'avancado'
);

create type public.user_contest_status as enum (
  'ativo',
  'pausado',
  'concluido',
  'arquivado'
);

create type public.study_hours_option as enum (
  '30min',
  '1h',
  '2h',
  '3h',
  '4h',
  '4h_plus'
);

-- -----------------------------------------------------------------------------
-- Preferências do usuário (onboarding + perfil)
-- -----------------------------------------------------------------------------

create table public.user_preferences (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  daily_hours public.study_hours_option not null default '2h',
  days_per_week smallint not null default 5
    check (days_per_week between 1 and 7),
  experience_level public.experience_level not null default 'iniciante',
  onboarding_completed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

comment on table public.user_preferences is
  'Preferências de estudo do usuário (onboarding). Independente do concurso ativo.';

create trigger user_preferences_set_updated_at
before update on public.user_preferences
for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Catálogo oficial (somente leitura no client; seeds/admin escrevem)
-- -----------------------------------------------------------------------------

create table public.official_contests (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  short_name text,
  organization text not null,
  organization_acronym text,
  category public.contest_category not null,
  area text not null default 'Tribunais',
  state_code char(2),
  exam_board_id uuid references public.exam_boards (id) on delete set null,
  education_level public.education_level,
  status public.contest_status not null default 'previsto',
  salary_min numeric(12, 2),
  salary_max numeric(12, 2),
  last_edict_year integer check (last_edict_year is null or last_edict_year between 1990 and 2100),
  exam_date date,
  description text,
  is_published boolean not null default true,
  sort_order integer not null default 0,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

comment on table public.official_contests is
  'Catálogo oficial de concursos. Nunca alterado pelo usuário final.';

create trigger official_contests_set_updated_at
before update on public.official_contests
for each row execute function public.set_updated_at();

create index official_contests_category_idx on public.official_contests (category, sort_order);
create index official_contests_area_idx on public.official_contests (area);
create index official_contests_state_idx on public.official_contests (state_code);
create index official_contests_status_idx on public.official_contests (status);
create index official_contests_search_idx on public.official_contests
  using gin (to_tsvector('portuguese', coalesce(name, '') || ' ' || coalesce(organization, '') || ' ' || coalesce(organization_acronym, '')));

create table public.official_positions (
  id uuid primary key default gen_random_uuid(),
  official_contest_id uuid not null references public.official_contests (id) on delete cascade,
  slug text not null,
  name text not null,
  education_level public.education_level not null default 'superior',
  salary numeric(12, 2),
  vacancies integer,
  area text,
  description text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (official_contest_id, slug)
);

comment on table public.official_positions is
  'Cargos oficiais vinculados a um concurso do catálogo.';

create trigger official_positions_set_updated_at
before update on public.official_positions
for each row execute function public.set_updated_at();

create index official_positions_contest_idx
  on public.official_positions (official_contest_id, sort_order);

-- Catálogo de matérias oficiais (compartilhado entre cargos).
create table public.official_subjects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null unique,
  area text,
  icon_key text,
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

comment on table public.official_subjects is
  'Matérias do catálogo oficial (fonte de verdade para seed de pesos).';

create trigger official_subjects_set_updated_at
before update on public.official_subjects
for each row execute function public.set_updated_at();

create table public.official_subject_weights (
  id uuid primary key default gen_random_uuid(),
  official_position_id uuid not null references public.official_positions (id) on delete cascade,
  official_subject_id uuid not null references public.official_subjects (id) on delete cascade,
  weight numeric(5, 2) not null default 1
    check (weight > 0),
  priority smallint not null default 3
    check (priority between 1 and 5),
  estimated_questions integer check (estimated_questions is null or estimated_questions > 0),
  area text,
  education_level public.education_level,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  unique (official_position_id, official_subject_id)
);

comment on table public.official_subject_weights is
  'Pesos, prioridades e estimativas de questões por cargo oficial.';

create index official_subject_weights_position_idx
  on public.official_subject_weights (official_position_id, sort_order);
create index official_subject_weights_subject_idx
  on public.official_subject_weights (official_subject_id);

-- -----------------------------------------------------------------------------
-- Concursos personalizados do usuário
-- -----------------------------------------------------------------------------

create table public.user_contests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  official_contest_id uuid references public.official_contests (id) on delete set null,
  official_position_id uuid references public.official_positions (id) on delete set null,
  name text not null,
  position_name text not null,
  organization text not null,
  organization_acronym text,
  exam_board_name text,
  category public.contest_category,
  exam_date date,
  status public.user_contest_status not null default 'ativo',
  is_active boolean not null default false,
  daily_hours public.study_hours_option not null default '2h',
  days_per_week smallint not null default 5
    check (days_per_week between 1 and 7),
  weekly_hours numeric(5, 2),
  daily_goal_minutes integer not null default 120 check (daily_goal_minutes > 0),
  question_difficulty public.difficulty_level not null default 'medium',
  salary numeric(12, 2),
  education_level public.education_level,
  notes text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

comment on table public.user_contests is
  'Concurso personalizado do usuário (cópia do catálogo + configs privadas).';
comment on column public.user_contests.is_active is
  'Apenas um concurso pode estar ativo por usuário (garantido por índice único parcial).';

create trigger user_contests_set_updated_at
before update on public.user_contests
for each row execute function public.set_updated_at();

create unique index user_contests_one_active_idx
  on public.user_contests (user_id)
  where is_active;

create index user_contests_user_idx on public.user_contests (user_id, created_at desc);
create index user_contests_official_idx on public.user_contests (official_contest_id);

create table public.contest_subjects (
  id uuid primary key default gen_random_uuid(),
  user_contest_id uuid not null references public.user_contests (id) on delete cascade,
  official_subject_id uuid references public.official_subjects (id) on delete set null,
  subject_id uuid references public.subjects (id) on delete set null,
  name text not null,
  weight numeric(5, 2) not null default 1 check (weight > 0),
  priority smallint not null default 3 check (priority between 1 and 5),
  estimated_questions integer check (estimated_questions is null or estimated_questions > 0),
  is_enabled boolean not null default true,
  progress_percent numeric(5, 2) not null default 0
    check (progress_percent between 0 and 100),
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

comment on table public.contest_subjects is
  'Matérias e pesos do concurso do usuário (editáveis; não alteram o catálogo).';

create trigger contest_subjects_set_updated_at
before update on public.contest_subjects
for each row execute function public.set_updated_at();

create index contest_subjects_contest_idx
  on public.contest_subjects (user_contest_id, sort_order);

create table public.contest_progress (
  id uuid primary key default gen_random_uuid(),
  user_contest_id uuid not null references public.user_contests (id) on delete cascade,
  total_study_minutes integer not null default 0 check (total_study_minutes >= 0),
  total_questions integer not null default 0 check (total_questions >= 0),
  correct_questions integer not null default 0 check (correct_questions >= 0),
  flashcards_reviewed integer not null default 0 check (flashcards_reviewed >= 0),
  subjects_completed integer not null default 0 check (subjects_completed >= 0),
  overall_percent numeric(5, 2) not null default 0
    check (overall_percent between 0 and 100),
  last_studied_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (user_contest_id)
);

comment on table public.contest_progress is
  'Progresso agregado por concurso do usuário.';

create trigger contest_progress_set_updated_at
before update on public.contest_progress
for each row execute function public.set_updated_at();

-- Metas por concurso (independentes entre concursos).
create table public.study_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  user_contest_id uuid not null references public.user_contests (id) on delete cascade,
  daily_study_minutes integer not null default 120 check (daily_study_minutes > 0),
  daily_questions integer not null default 40 check (daily_questions > 0),
  weekly_study_minutes integer not null default 600 check (weekly_study_minutes > 0),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (user_contest_id)
);

comment on table public.study_goals is
  'Metas de estudo por concurso do usuário.';

create trigger study_goals_set_updated_at
before update on public.study_goals
for each row execute function public.set_updated_at();

create index study_goals_user_idx on public.study_goals (user_id);

-- Histórico de questões por concurso (espelha/ evolui question_attempts).
create table public.question_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  user_contest_id uuid references public.user_contests (id) on delete set null,
  question_id uuid not null references public.questions (id) on delete cascade,
  question_attempt_id uuid references public.question_attempts (id) on delete set null,
  is_correct boolean,
  difficulty public.difficulty_level,
  time_spent_seconds integer check (time_spent_seconds is null or time_spent_seconds >= 0),
  answered_at timestamptz not null default timezone('utc', now())
);

comment on table public.question_history is
  'Histórico de respostas escopado por concurso (estatísticas independentes).';

create index question_history_user_contest_idx
  on public.question_history (user_contest_id, answered_at desc);
create index question_history_user_idx
  on public.question_history (user_id, answered_at desc);

-- Escopo de concurso nas tabelas de estudo já existentes.
alter table public.study_sessions
  add column if not exists user_contest_id uuid
    references public.user_contests (id) on delete set null;

alter table public.practice_sessions
  add column if not exists user_contest_id uuid
    references public.user_contests (id) on delete set null;

alter table public.flashcard_decks
  add column if not exists user_contest_id uuid
    references public.user_contests (id) on delete set null;

alter table public.user_daily_stats
  add column if not exists user_contest_id uuid
    references public.user_contests (id) on delete set null;

alter table public.study_plans
  add column if not exists user_contest_id uuid
    references public.user_contests (id) on delete set null;

alter table public.profiles
  add column if not exists onboarding_completed_at timestamptz;

create index if not exists study_sessions_contest_idx
  on public.study_sessions (user_contest_id, started_at desc);
create index if not exists practice_sessions_contest_idx
  on public.practice_sessions (user_contest_id, started_at desc);
create index if not exists flashcard_decks_contest_idx
  on public.flashcard_decks (user_contest_id);
create index if not exists user_daily_stats_contest_idx
  on public.user_daily_stats (user_contest_id, day desc);

-- -----------------------------------------------------------------------------
-- Preferências no signup
-- -----------------------------------------------------------------------------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data ->> 'full_name',
      new.raw_user_meta_data ->> 'name',
      split_part(new.email, '@', 1)
    ),
    new.raw_user_meta_data ->> 'avatar_url'
  );

  insert into public.user_settings (user_id) values (new.id);
  insert into public.user_goals (user_id) values (new.id);
  insert into public.user_preferences (user_id) values (new.id);

  return new;
end;
$$;

-- Backfill preferências para usuários já existentes.
insert into public.user_preferences (user_id)
select p.id from public.profiles p
where not exists (
  select 1 from public.user_preferences up where up.user_id = p.id
);

-- -----------------------------------------------------------------------------
-- Helpers: horas diárias → minutos
-- -----------------------------------------------------------------------------

create or replace function public.study_hours_to_minutes(option public.study_hours_option)
returns integer
language sql
immutable
as $$
  select case option
    when '30min' then 30
    when '1h' then 60
    when '2h' then 120
    when '3h' then 180
    when '4h' then 240
    when '4h_plus' then 300
    else 120
  end;
$$;

-- -----------------------------------------------------------------------------
-- Trigger: apenas 1 concurso ativo
-- -----------------------------------------------------------------------------

create or replace function public.ensure_single_active_user_contest()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.is_active then
    update public.user_contests
    set is_active = false,
        updated_at = timezone('utc', now())
    where user_id = new.user_id
      and id is distinct from new.id
      and is_active;
  end if;
  return new;
end;
$$;

create trigger user_contests_single_active
before insert or update of is_active on public.user_contests
for each row
when (new.is_active = true)
execute function public.ensure_single_active_user_contest();

-- -----------------------------------------------------------------------------
-- RPC: concluir onboarding
-- -----------------------------------------------------------------------------

create or replace function public.complete_onboarding(
  p_full_name text,
  p_avatar_url text default null,
  p_daily_hours public.study_hours_option default '2h',
  p_days_per_week smallint default 5,
  p_experience_level public.experience_level default 'iniciante'
)
returns public.user_preferences
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_prefs public.user_preferences;
  v_minutes integer;
begin
  if v_uid is null then
    raise exception 'Não autenticado';
  end if;

  if p_days_per_week < 1 or p_days_per_week > 7 then
    raise exception 'days_per_week inválido';
  end if;

  update public.profiles
  set
    full_name = coalesce(nullif(trim(p_full_name), ''), full_name),
    avatar_url = coalesce(p_avatar_url, avatar_url),
    onboarding_completed_at = timezone('utc', now()),
    updated_at = timezone('utc', now())
  where id = v_uid;

  v_minutes := public.study_hours_to_minutes(p_daily_hours);

  insert into public.user_preferences (
    user_id, daily_hours, days_per_week, experience_level, onboarding_completed_at
  )
  values (
    v_uid, p_daily_hours, p_days_per_week, p_experience_level, timezone('utc', now())
  )
  on conflict (user_id) do update
  set
    daily_hours = excluded.daily_hours,
    days_per_week = excluded.days_per_week,
    experience_level = excluded.experience_level,
    onboarding_completed_at = timezone('utc', now()),
    updated_at = timezone('utc', now())
  returning * into v_prefs;

  update public.user_goals
  set
    daily_study_minutes = v_minutes,
    weekly_study_minutes = v_minutes * p_days_per_week,
    updated_at = timezone('utc', now())
  where user_id = v_uid;

  return v_prefs;
end;
$$;

grant execute on function public.complete_onboarding(text, text, public.study_hours_option, smallint, public.experience_level)
  to authenticated;

-- -----------------------------------------------------------------------------
-- RPC: iniciar estudo a partir do catálogo (copia matérias/metas/progresso)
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
  v_user_contest public.user_contests;
  v_prefs public.user_preferences;
  v_minutes integer;
begin
  if v_uid is null then
    raise exception 'Não autenticado';
  end if;

  select * into v_position
  from public.official_positions
  where id = p_official_position_id and is_active;

  if not found then
    raise exception 'Cargo oficial não encontrado';
  end if;

  select * into v_contest
  from public.official_contests
  where id = v_position.official_contest_id and is_published;

  if not found then
    raise exception 'Concurso oficial não encontrado';
  end if;

  select acronym into v_board_name
  from public.exam_boards
  where id = v_contest.exam_board_id;

  select * into v_prefs from public.user_preferences where user_id = v_uid;
  v_minutes := public.study_hours_to_minutes(coalesce(v_prefs.daily_hours, '2h'));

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
    sort_order
  )
  select
    v_user_contest.id,
    osw.official_subject_id,
    s.id,
    os.name,
    osw.weight,
    osw.priority,
    osw.estimated_questions,
    osw.sort_order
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

  -- Plano inicial leve (tarefas placeholder futuras).
  insert into public.study_plans (user_id, exam_id, title, user_contest_id)
  values (
    v_uid,
    null,
    'Plano inicial — ' || v_user_contest.position_name,
    v_user_contest.id
  );

  update public.profiles
  set
    focus_exam = v_user_contest.position_name || ' — ' || coalesce(v_user_contest.organization_acronym, v_user_contest.organization),
    updated_at = timezone('utc', now())
  where id = v_uid;

  return v_user_contest;
end;
$$;

grant execute on function public.start_studying_position(uuid, boolean) to authenticated;

-- -----------------------------------------------------------------------------
-- RPC: definir concurso ativo
-- -----------------------------------------------------------------------------

create or replace function public.set_active_user_contest(p_user_contest_id uuid)
returns public.user_contests
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_row public.user_contests;
begin
  if v_uid is null then
    raise exception 'Não autenticado';
  end if;

  update public.user_contests
  set is_active = true, updated_at = timezone('utc', now())
  where id = p_user_contest_id and user_id = v_uid
  returning * into v_row;

  if not found then
    raise exception 'Concurso não encontrado';
  end if;

  update public.profiles
  set
    focus_exam = v_row.position_name || ' — ' || coalesce(v_row.organization_acronym, v_row.organization),
    updated_at = timezone('utc', now())
  where id = v_uid;

  return v_row;
end;
$$;

grant execute on function public.set_active_user_contest(uuid) to authenticated;

-- -----------------------------------------------------------------------------
-- RPC: duplicar concurso do usuário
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
    weight, priority, estimated_questions, is_enabled, sort_order
  )
  select
    v_new.id, official_subject_id, subject_id, name,
    weight, priority, estimated_questions, is_enabled, sort_order
  from public.contest_subjects
  where user_contest_id = v_src.id;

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

-- -----------------------------------------------------------------------------
-- RLS
-- -----------------------------------------------------------------------------

alter table public.user_preferences enable row level security;
alter table public.official_contests enable row level security;
alter table public.official_positions enable row level security;
alter table public.official_subjects enable row level security;
alter table public.official_subject_weights enable row level security;
alter table public.user_contests enable row level security;
alter table public.contest_subjects enable row level security;
alter table public.contest_progress enable row level security;
alter table public.study_goals enable row level security;
alter table public.question_history enable row level security;

create policy "user_preferences_all_own"
  on public.user_preferences for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "official_contests_select_published"
  on public.official_contests for select to authenticated
  using (is_published or public.is_admin());

create policy "official_contests_write_admin"
  on public.official_contests for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "official_positions_select_authenticated"
  on public.official_positions for select to authenticated using (true);

create policy "official_positions_write_admin"
  on public.official_positions for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "official_subjects_select_authenticated"
  on public.official_subjects for select to authenticated using (true);

create policy "official_subjects_write_admin"
  on public.official_subjects for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "official_subject_weights_select_authenticated"
  on public.official_subject_weights for select to authenticated using (true);

create policy "official_subject_weights_write_admin"
  on public.official_subject_weights for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "user_contests_all_own"
  on public.user_contests for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "contest_subjects_all_own"
  on public.contest_subjects for all to authenticated
  using (
    exists (
      select 1 from public.user_contests uc
      where uc.id = user_contest_id and uc.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.user_contests uc
      where uc.id = user_contest_id and uc.user_id = auth.uid()
    )
  );

create policy "contest_progress_all_own"
  on public.contest_progress for all to authenticated
  using (
    exists (
      select 1 from public.user_contests uc
      where uc.id = user_contest_id and uc.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.user_contests uc
      where uc.id = user_contest_id and uc.user_id = auth.uid()
    )
  );

create policy "study_goals_contest_all_own"
  on public.study_goals for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "question_history_all_own"
  on public.question_history for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
