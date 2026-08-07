-- =============================================================================
-- AprovIA / Concurseiro IA — Schema inicial (PostgreSQL + Supabase)
-- =============================================================================
-- Domínio: aplicativo de estudos para concursos públicos.
-- Inclui: tabelas, relacionamentos (FKs), índices, comentários, triggers e RLS.
-- =============================================================================

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- Funções utilitárias
-- -----------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

comment on function public.set_updated_at() is
  'Atualiza automaticamente a coluna updated_at em UPDATE.';

-- -----------------------------------------------------------------------------
-- Enums
-- -----------------------------------------------------------------------------

create type public.app_role as enum ('user', 'admin');

create type public.difficulty_level as enum ('easy', 'medium', 'hard');

create type public.question_kind as enum (
  'multiple_choice',
  'true_false',
  'discursive'
);

create type public.study_session_kind as enum (
  'pomodoro',
  'reading',
  'questions',
  'flashcards',
  'mixed'
);

create type public.study_task_kind as enum (
  'reading',
  'questions',
  'flashcards',
  'summary',
  'revision',
  'custom'
);

create type public.study_task_status as enum ('pending', 'done', 'skipped');

create type public.flashcard_rating as enum ('again', 'hard', 'good', 'easy');

create type public.ai_message_role as enum ('user', 'assistant', 'system');

create type public.notification_kind as enum (
  'daily_reminder',
  'review_due',
  'streak',
  'goal',
  'achievement',
  'system'
);

-- -----------------------------------------------------------------------------
-- 1) Perfis e preferências
-- -----------------------------------------------------------------------------

-- Perfil do concurseiro (1:1 com auth.users).
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  avatar_url text,
  focus_exam text,
  bio text,
  role public.app_role not null default 'user',
  timezone text not null default 'America/Sao_Paulo',
  streak_current integer not null default 0 check (streak_current >= 0),
  streak_best integer not null default 0 check (streak_best >= 0),
  last_study_date date,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

comment on table public.profiles is
  'Perfil do usuário autenticado: nome, foco de concurso, streak e papel (user/admin).';
comment on column public.profiles.focus_exam is
  'Cargo/concurso em foco (ex.: Analista TRT), exibido no perfil e no dashboard.';
comment on column public.profiles.streak_current is
  'Dias consecutivos com pelo menos uma sessão de estudo registrada.';

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'admin'
  );
$$;

comment on function public.is_admin() is
  'Retorna true se o usuário autenticado tiver role admin.';

-- Preferências do app (notificações, tema, pomodoro, idioma).
create table public.user_settings (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  push_notifications boolean not null default true,
  daily_reminder boolean not null default true,
  daily_reminder_time time not null default '18:00',
  sound_feedback boolean not null default false,
  dark_mode boolean not null default false,
  language text not null default 'pt-BR',
  offline_download boolean not null default false,
  pomodoro_focus_minutes integer not null default 25
    check (pomodoro_focus_minutes between 5 and 120),
  pomodoro_break_minutes integer not null default 5
    check (pomodoro_break_minutes between 1 and 60),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

comment on table public.user_settings is
  'Configurações pessoais do app: lembretes, tema, sons e tempos de pomodoro.';

create trigger user_settings_set_updated_at
before update on public.user_settings
for each row execute function public.set_updated_at();

-- Metas diárias/semanais do usuário.
create table public.user_goals (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  daily_study_minutes integer not null default 180 check (daily_study_minutes > 0),
  daily_questions integer not null default 40 check (daily_questions > 0),
  weekly_study_minutes integer not null default 1260 check (weekly_study_minutes > 0),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

comment on table public.user_goals is
  'Metas de estudo do usuário (minutos/dia, questões/dia, minutos/semana).';

create trigger user_goals_set_updated_at
before update on public.user_goals
for each row execute function public.set_updated_at();

-- Cadastro automático ao criar usuário no Auth.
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

  return new;
end;
$$;

comment on function public.handle_new_user() is
  'No signup: cria profiles, user_settings e user_goals para o novo usuário.';

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- -----------------------------------------------------------------------------
-- 2) Catálogo de concursos, matérias e tópicos
-- -----------------------------------------------------------------------------

-- Bancas examinadoras (CESPE/Cebraspe, FCC, FGV, etc.).
create table public.exam_boards (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  acronym text not null unique,
  created_at timestamptz not null default timezone('utc', now())
);

comment on table public.exam_boards is
  'Bancas organizadoras de concursos (ex.: CESPE, FCC, FGV).';

-- Concursos/cargos (ex.: Analista Judiciário - TRT).
create table public.exams (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  organization text,
  exam_board_id uuid references public.exam_boards (id) on delete set null,
  year integer check (year is null or year between 1990 and 2100),
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

comment on table public.exams is
  'Concursos ou cargos-alvo que o usuário pode acompanhar.';

create trigger exams_set_updated_at
before update on public.exams
for each row execute function public.set_updated_at();

create index exams_board_idx on public.exams (exam_board_id);
create index exams_active_idx on public.exams (is_active) where is_active;

-- Matérias (Direito Constitucional, Português, etc.).
create table public.subjects (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  description text,
  icon_key text,
  tint_key text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

comment on table public.subjects is
  'Matérias de estudo compartilhadas (catálogo). Ex.: Direito Administrativo.';
comment on column public.subjects.icon_key is
  'Chave do ícone no front (ex.: scale, book-text) — evita persistir componente React.';

create trigger subjects_set_updated_at
before update on public.subjects
for each row execute function public.set_updated_at();

create index subjects_active_sort_idx on public.subjects (is_active, sort_order);

-- Tópicos/assuntos dentro de uma matéria.
create table public.topics (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects (id) on delete cascade,
  name text not null,
  slug text not null,
  description text,
  sort_order integer not null default 0,
  estimated_minutes integer check (estimated_minutes is null or estimated_minutes > 0),
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (subject_id, slug)
);

comment on table public.topics is
  'Assuntos de uma matéria (ex.: Concordância verbal em Português).';

create trigger topics_set_updated_at
before update on public.topics
for each row execute function public.set_updated_at();

create index topics_subject_idx on public.topics (subject_id, sort_order);

-- Quais matérias entram no edital de um concurso.
create table public.exam_subjects (
  exam_id uuid not null references public.exams (id) on delete cascade,
  subject_id uuid not null references public.subjects (id) on delete cascade,
  weight numeric(5, 2) check (weight is null or weight > 0),
  primary key (exam_id, subject_id)
);

comment on table public.exam_subjects is
  'Relacionamento N:N entre concurso e matérias do edital, com peso opcional.';

create index exam_subjects_subject_idx on public.exam_subjects (subject_id);

-- Matérias que o usuário está estudando + progresso agregado.
create table public.user_subjects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  subject_id uuid not null references public.subjects (id) on delete cascade,
  exam_id uuid references public.exams (id) on delete set null,
  progress_percent numeric(5, 2) not null default 0
    check (progress_percent between 0 and 100),
  topics_done integer not null default 0 check (topics_done >= 0),
  is_favorite boolean not null default false,
  last_studied_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (user_id, subject_id)
);

comment on table public.user_subjects is
  'Matérias acompanhadas pelo usuário, com progresso e última data de estudo.';

create trigger user_subjects_set_updated_at
before update on public.user_subjects
for each row execute function public.set_updated_at();

create index user_subjects_user_idx on public.user_subjects (user_id, last_studied_at desc nulls last);
create index user_subjects_subject_idx on public.user_subjects (subject_id);

-- Progresso do usuário por tópico.
create table public.user_topic_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  topic_id uuid not null references public.topics (id) on delete cascade,
  is_done boolean not null default false,
  mastery_percent numeric(5, 2) not null default 0
    check (mastery_percent between 0 and 100),
  completed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (user_id, topic_id)
);

comment on table public.user_topic_progress is
  'Status de conclusão/domínio do usuário em cada tópico.';

create trigger user_topic_progress_set_updated_at
before update on public.user_topic_progress
for each row execute function public.set_updated_at();

create index user_topic_progress_user_idx on public.user_topic_progress (user_id, is_done);

-- -----------------------------------------------------------------------------
-- 3) Questões e prática
-- -----------------------------------------------------------------------------

-- Banco de questões (conteúdo compartilhado / curado).
create table public.questions (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects (id) on delete restrict,
  topic_id uuid references public.topics (id) on delete set null,
  exam_board_id uuid references public.exam_boards (id) on delete set null,
  exam_id uuid references public.exams (id) on delete set null,
  year integer check (year is null or year between 1990 and 2100),
  kind public.question_kind not null default 'multiple_choice',
  difficulty public.difficulty_level not null default 'medium',
  stem text not null,
  explanation text,
  source_label text, -- ex.: "CESPE • 2023"
  is_active boolean not null default true,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

comment on table public.questions is
  'Questões de concurso: enunciado, banca, ano, matéria, tópico e dificuldade.';
comment on column public.questions.source_label is
  'Rótulo curto exibido na UI (ex.: CESPE • 2023).';
comment on column public.questions.explanation is
  'Comentário/gabarito comentado exibido após a resposta.';

create trigger questions_set_updated_at
before update on public.questions
for each row execute function public.set_updated_at();

create index questions_subject_topic_idx on public.questions (subject_id, topic_id);
create index questions_board_year_idx on public.questions (exam_board_id, year desc);
create index questions_difficulty_idx on public.questions (difficulty) where is_active;
create index questions_active_idx on public.questions (is_active) where is_active;
create index questions_created_at_idx on public.questions (created_at desc);

-- Alternativas A/B/C/D/E.
create table public.question_options (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions (id) on delete cascade,
  letter char(1) not null check (letter ~ '^[A-E]$'),
  body text not null,
  is_correct boolean not null default false,
  sort_order integer not null default 0,
  unique (question_id, letter)
);

comment on table public.question_options is
  'Alternativas de uma questão objetiva, com flag de gabarito.';

create index question_options_question_idx on public.question_options (question_id, sort_order);

-- Garante no máximo um gabarito correto por questão de múltipla escolha.
create unique index question_options_one_correct_idx
  on public.question_options (question_id)
  where is_correct;

-- Sessão de resolução de questões (ex.: bloco de 20).
create table public.practice_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  subject_id uuid references public.subjects (id) on delete set null,
  topic_id uuid references public.topics (id) on delete set null,
  title text,
  total_questions integer not null default 0 check (total_questions >= 0),
  correct_count integer not null default 0 check (correct_count >= 0),
  wrong_count integer not null default 0 check (wrong_count >= 0),
  skipped_count integer not null default 0 check (skipped_count >= 0),
  started_at timestamptz not null default timezone('utc', now()),
  finished_at timestamptz,
  created_at timestamptz not null default timezone('utc', now())
);

comment on table public.practice_sessions is
  'Bloco de prática de questões do usuário (histórico e contadores).';

create index practice_sessions_user_idx
  on public.practice_sessions (user_id, started_at desc);

-- Cada tentativa/resposta individual.
create table public.question_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  question_id uuid not null references public.questions (id) on delete cascade,
  practice_session_id uuid references public.practice_sessions (id) on delete set null,
  selected_option_id uuid references public.question_options (id) on delete set null,
  is_correct boolean,
  time_spent_seconds integer check (time_spent_seconds is null or time_spent_seconds >= 0),
  answered_at timestamptz not null default timezone('utc', now())
);

comment on table public.question_attempts is
  'Histórico de respostas do usuário a questões (acerto, tempo, sessão).';

create index question_attempts_user_answered_idx
  on public.question_attempts (user_id, answered_at desc);
create index question_attempts_question_idx
  on public.question_attempts (question_id);
create index question_attempts_session_idx
  on public.question_attempts (practice_session_id);
create index question_attempts_user_question_idx
  on public.question_attempts (user_id, question_id, answered_at desc);

-- -----------------------------------------------------------------------------
-- 4) Flashcards (repetição espaçada)
-- -----------------------------------------------------------------------------

create table public.flashcard_decks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete cascade,
  subject_id uuid references public.subjects (id) on delete set null,
  topic_id uuid references public.topics (id) on delete set null,
  title text not null,
  description text,
  is_public boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

comment on table public.flashcard_decks is
  'Baralhos de flashcards. user_id nulo = deck do sistema; is_public = compartilhado.';

create trigger flashcard_decks_set_updated_at
before update on public.flashcard_decks
for each row execute function public.set_updated_at();

create index flashcard_decks_user_idx on public.flashcard_decks (user_id);
create index flashcard_decks_subject_idx on public.flashcard_decks (subject_id);
create index flashcard_decks_public_idx on public.flashcard_decks (is_public) where is_public;

create table public.flashcards (
  id uuid primary key default gen_random_uuid(),
  deck_id uuid not null references public.flashcard_decks (id) on delete cascade,
  front text not null,
  back text not null,
  hint text,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

comment on table public.flashcards is
  'Cartões individuais (frente/verso) pertencentes a um baralho.';

create trigger flashcards_set_updated_at
before update on public.flashcards
for each row execute function public.set_updated_at();

create index flashcards_deck_idx on public.flashcards (deck_id, sort_order);

-- Estado SRS por usuário/cartão (estilo SM-2 simplificado).
create table public.flashcard_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  flashcard_id uuid not null references public.flashcards (id) on delete cascade,
  ease_factor numeric(4, 2) not null default 2.50 check (ease_factor >= 1.30),
  interval_days integer not null default 0 check (interval_days >= 0),
  repetitions integer not null default 0 check (repetitions >= 0),
  due_at timestamptz not null default timezone('utc', now()),
  last_rating public.flashcard_rating,
  last_reviewed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (user_id, flashcard_id)
);

comment on table public.flashcard_progress is
  'Progresso de repetição espaçada do usuário por cartão (due_at, ease, intervalo).';

create trigger flashcard_progress_set_updated_at
before update on public.flashcard_progress
for each row execute function public.set_updated_at();

create index flashcard_progress_due_idx
  on public.flashcard_progress (user_id, due_at);
create index flashcard_progress_card_idx
  on public.flashcard_progress (flashcard_id);

-- Log de cada revisão (para analytics).
create table public.flashcard_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  flashcard_id uuid not null references public.flashcards (id) on delete cascade,
  rating public.flashcard_rating not null,
  reviewed_at timestamptz not null default timezone('utc', now())
);

comment on table public.flashcard_reviews is
  'Histórico imutável de revisões de flashcards (rating + timestamp).';

create index flashcard_reviews_user_idx
  on public.flashcard_reviews (user_id, reviewed_at desc);
create index flashcard_reviews_card_idx
  on public.flashcard_reviews (flashcard_id);

-- -----------------------------------------------------------------------------
-- 5) Plano de estudos e sessões (pomodoro / foco)
-- -----------------------------------------------------------------------------

create table public.study_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  exam_id uuid references public.exams (id) on delete set null,
  title text not null,
  description text,
  starts_on date,
  ends_on date,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  check (ends_on is null or starts_on is null or ends_on >= starts_on)
);

comment on table public.study_plans is
  'Plano de estudos do usuário vinculado opcionalmente a um concurso.';

create trigger study_plans_set_updated_at
before update on public.study_plans
for each row execute function public.set_updated_at();

create index study_plans_user_active_idx
  on public.study_plans (user_id, is_active);

-- Tarefas do dia / do plano (checklist da tela de estudos).
create table public.study_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  study_plan_id uuid references public.study_plans (id) on delete set null,
  subject_id uuid references public.subjects (id) on delete set null,
  topic_id uuid references public.topics (id) on delete set null,
  title text not null,
  kind public.study_task_kind not null default 'custom',
  status public.study_task_status not null default 'pending',
  due_on date,
  target_questions integer check (target_questions is null or target_questions > 0),
  estimated_minutes integer check (estimated_minutes is null or estimated_minutes > 0),
  completed_at timestamptz,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

comment on table public.study_tasks is
  'Tarefas de estudo (ler capítulo, resolver N questões, revisar flashcards, etc.).';

create trigger study_tasks_set_updated_at
before update on public.study_tasks
for each row execute function public.set_updated_at();

create index study_tasks_user_due_idx
  on public.study_tasks (user_id, due_on, status);
create index study_tasks_plan_idx
  on public.study_tasks (study_plan_id, sort_order);

-- Sessões cronometradas (pomodoro / foco).
create table public.study_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  subject_id uuid references public.subjects (id) on delete set null,
  topic_id uuid references public.topics (id) on delete set null,
  study_plan_id uuid references public.study_plans (id) on delete set null,
  kind public.study_session_kind not null default 'pomodoro',
  title text,
  pomodoro_cycle integer check (pomodoro_cycle is null or pomodoro_cycle > 0),
  planned_duration_seconds integer check (planned_duration_seconds is null or planned_duration_seconds > 0),
  duration_seconds integer not null default 0 check (duration_seconds >= 0),
  questions_answered integer not null default 0 check (questions_answered >= 0),
  notes text,
  started_at timestamptz not null default timezone('utc', now()),
  ended_at timestamptz,
  created_at timestamptz not null default timezone('utc', now())
);

comment on table public.study_sessions is
  'Sessões de estudo cronometradas: duração, ciclo pomodoro, matéria e estatísticas.';

create index study_sessions_user_started_idx
  on public.study_sessions (user_id, started_at desc);
create index study_sessions_subject_idx
  on public.study_sessions (subject_id, started_at desc);

-- -----------------------------------------------------------------------------
-- 6) Tutor de IA
-- -----------------------------------------------------------------------------

create table public.ai_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  subject_id uuid references public.subjects (id) on delete set null,
  topic_id uuid references public.topics (id) on delete set null,
  title text not null default 'Nova conversa',
  is_archived boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

comment on table public.ai_conversations is
  'Conversas do tutor de IA por usuário, opcionalmente contextualizadas por matéria.';

create trigger ai_conversations_set_updated_at
before update on public.ai_conversations
for each row execute function public.set_updated_at();

create index ai_conversations_user_idx
  on public.ai_conversations (user_id, updated_at desc);

create table public.ai_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.ai_conversations (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role public.ai_message_role not null,
  content text not null,
  tokens_used integer check (tokens_used is null or tokens_used >= 0),
  created_at timestamptz not null default timezone('utc', now())
);

comment on table public.ai_messages is
  'Mensagens de uma conversa com o tutor de IA (user/assistant/system).';

create index ai_messages_conversation_idx
  on public.ai_messages (conversation_id, created_at);
create index ai_messages_user_idx
  on public.ai_messages (user_id, created_at desc);

-- -----------------------------------------------------------------------------
-- 7) Estatísticas diárias, conquistas e notificações
-- -----------------------------------------------------------------------------

-- Agregados diários para dashboard/gráficos (1 linha por usuário/dia).
create table public.user_daily_stats (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  day date not null,
  study_seconds integer not null default 0 check (study_seconds >= 0),
  questions_answered integer not null default 0 check (questions_answered >= 0),
  questions_correct integer not null default 0 check (questions_correct >= 0),
  flashcards_reviewed integer not null default 0 check (flashcards_reviewed >= 0),
  pomodoro_cycles integer not null default 0 check (pomodoro_cycles >= 0),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (user_id, day)
);

comment on table public.user_daily_stats is
  'Resumo diário de estudo para streaks, meta do dia e gráficos semanais.';

create trigger user_daily_stats_set_updated_at
before update on public.user_daily_stats
for each row execute function public.set_updated_at();

create index user_daily_stats_user_day_idx
  on public.user_daily_stats (user_id, day desc);

-- Catálogo de conquistas.
create table public.achievements (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  title text not null,
  description text not null,
  icon_key text,
  threshold integer,
  created_at timestamptz not null default timezone('utc', now())
);

comment on table public.achievements is
  'Conquistas/badges disponíveis no app (catálogo).';

create table public.user_achievements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  achievement_id uuid not null references public.achievements (id) on delete cascade,
  unlocked_at timestamptz not null default timezone('utc', now()),
  unique (user_id, achievement_id)
);

comment on table public.user_achievements is
  'Conquistas desbloqueadas por cada usuário.';

create index user_achievements_user_idx
  on public.user_achievements (user_id, unlocked_at desc);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind public.notification_kind not null default 'system',
  title text not null,
  body text not null,
  is_read boolean not null default false,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now())
);

comment on table public.notifications is
  'Notificações in-app (lembretes, revisões, streak, conquistas).';

create index notifications_user_unread_idx
  on public.notifications (user_id, is_read, created_at desc);

-- -----------------------------------------------------------------------------
-- Row Level Security (RLS)
-- -----------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.user_settings enable row level security;
alter table public.user_goals enable row level security;
alter table public.exam_boards enable row level security;
alter table public.exams enable row level security;
alter table public.subjects enable row level security;
alter table public.topics enable row level security;
alter table public.exam_subjects enable row level security;
alter table public.user_subjects enable row level security;
alter table public.user_topic_progress enable row level security;
alter table public.questions enable row level security;
alter table public.question_options enable row level security;
alter table public.practice_sessions enable row level security;
alter table public.question_attempts enable row level security;
alter table public.flashcard_decks enable row level security;
alter table public.flashcards enable row level security;
alter table public.flashcard_progress enable row level security;
alter table public.flashcard_reviews enable row level security;
alter table public.study_plans enable row level security;
alter table public.study_tasks enable row level security;
alter table public.study_sessions enable row level security;
alter table public.ai_conversations enable row level security;
alter table public.ai_messages enable row level security;
alter table public.user_daily_stats enable row level security;
alter table public.achievements enable row level security;
alter table public.user_achievements enable row level security;
alter table public.notifications enable row level security;

-- ----- profiles -----
create policy "profiles_select_own_or_admin"
  on public.profiles for select
  to authenticated
  using (id = auth.uid() or public.is_admin());

create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- Impede que o usuário altere o próprio role via client (somente admin/service_role).
create or replace function public.prevent_profile_role_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'UPDATE'
     and new.role is distinct from old.role
     and not public.is_admin() then
    raise exception 'Não é permitido alterar o papel (role) do perfil.';
  end if;
  return new;
end;
$$;

create trigger profiles_prevent_role_escalation
before update on public.profiles
for each row execute function public.prevent_profile_role_escalation();

-- ----- user_settings / user_goals -----
create policy "user_settings_all_own"
  on public.user_settings for all
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "user_goals_all_own"
  on public.user_goals for all
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- ----- catálogo público (leitura autenticada; escrita admin) -----
create policy "exam_boards_select_authenticated"
  on public.exam_boards for select to authenticated using (true);

create policy "exam_boards_write_admin"
  on public.exam_boards for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "exams_select_authenticated"
  on public.exams for select to authenticated using (true);

create policy "exams_write_admin"
  on public.exams for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "subjects_select_authenticated"
  on public.subjects for select to authenticated using (true);

create policy "subjects_write_admin"
  on public.subjects for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "topics_select_authenticated"
  on public.topics for select to authenticated using (true);

create policy "topics_write_admin"
  on public.topics for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "exam_subjects_select_authenticated"
  on public.exam_subjects for select to authenticated using (true);

create policy "exam_subjects_write_admin"
  on public.exam_subjects for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "questions_select_active_or_admin"
  on public.questions for select to authenticated
  using (is_active or public.is_admin());

create policy "questions_write_admin"
  on public.questions for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "question_options_select_via_question"
  on public.question_options for select to authenticated
  using (
    exists (
      select 1 from public.questions q
      where q.id = question_id
        and (q.is_active or public.is_admin())
    )
  );

create policy "question_options_write_admin"
  on public.question_options for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "achievements_select_authenticated"
  on public.achievements for select to authenticated using (true);

create policy "achievements_write_admin"
  on public.achievements for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ----- dados privados do usuário -----
create policy "user_subjects_all_own"
  on public.user_subjects for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "user_topic_progress_all_own"
  on public.user_topic_progress for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "practice_sessions_all_own"
  on public.practice_sessions for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "question_attempts_all_own"
  on public.question_attempts for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "flashcard_decks_select_own_public_or_system"
  on public.flashcard_decks for select to authenticated
  using (user_id = auth.uid() or is_public or user_id is null or public.is_admin());

create policy "flashcard_decks_insert_own"
  on public.flashcard_decks for insert to authenticated
  with check (user_id = auth.uid());

create policy "flashcard_decks_update_own"
  on public.flashcard_decks for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "flashcard_decks_delete_own"
  on public.flashcard_decks for delete to authenticated
  using (user_id = auth.uid());

create policy "flashcards_select_via_deck"
  on public.flashcards for select to authenticated
  using (
    exists (
      select 1 from public.flashcard_decks d
      where d.id = deck_id
        and (d.user_id = auth.uid() or d.is_public or d.user_id is null or public.is_admin())
    )
  );

create policy "flashcards_write_own_deck"
  on public.flashcards for all to authenticated
  using (
    exists (
      select 1 from public.flashcard_decks d
      where d.id = deck_id and d.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.flashcard_decks d
      where d.id = deck_id and d.user_id = auth.uid()
    )
  );

create policy "flashcard_progress_all_own"
  on public.flashcard_progress for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "flashcard_reviews_all_own"
  on public.flashcard_reviews for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "study_plans_all_own"
  on public.study_plans for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "study_tasks_all_own"
  on public.study_tasks for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "study_sessions_all_own"
  on public.study_sessions for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "ai_conversations_all_own"
  on public.ai_conversations for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "ai_messages_all_own"
  on public.ai_messages for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "user_daily_stats_all_own"
  on public.user_daily_stats for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "user_achievements_select_own"
  on public.user_achievements for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

create policy "user_achievements_insert_own"
  on public.user_achievements for insert to authenticated
  with check (user_id = auth.uid());

create policy "notifications_select_own"
  on public.notifications for select to authenticated
  using (user_id = auth.uid());

create policy "notifications_update_own"
  on public.notifications for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "notifications_delete_own"
  on public.notifications for delete to authenticated
  using (user_id = auth.uid());

-- Inserção de notificações costuma vir do backend (service_role).
-- Usuário autenticado não cria notificações arbitrariamente.

-- -----------------------------------------------------------------------------
-- Grants básicos para roles do Supabase
-- -----------------------------------------------------------------------------

grant usage on schema public to anon, authenticated;

grant select on all tables in schema public to authenticated;
grant insert, update, delete on all tables in schema public to authenticated;

grant usage, select on all sequences in schema public to authenticated;
