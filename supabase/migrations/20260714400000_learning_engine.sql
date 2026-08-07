-- =============================================================================
-- Learning Engine (Mentor Inteligente)
-- Tabelas de recomendações personalizadas, métricas de preparação e
-- extensão opcional de study_sessions (já existente).
-- Algoritmos ficam no app; estas tabelas persistem snapshots e missões.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1) Recomendações geradas para o usuário (não confundir com study_recommendations
--    do grafo oficial de conteúdo).
-- -----------------------------------------------------------------------------

create table if not exists public.study_recommendations_user (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  user_contest_id uuid references public.user_contests (id) on delete cascade,
  recommendation_date date not null default (timezone('utc', now()))::date,
  kind text not null
    check (kind in (
      'daily_plan',
      'next_study',
      'daily_mission',
      'session',
      'review',
      'weak_focus'
    )),
  contest_subject_id uuid,
  contest_topic_id uuid,
  contest_subtopic_id uuid,
  matter_name text,
  topic_name text,
  subtopic_name text,
  priority_score numeric(5, 2) not null default 0
    check (priority_score >= 0 and priority_score <= 100),
  recommended_minutes integer
    check (recommended_minutes is null or recommended_minutes >= 0),
  recommended_questions integer
    check (recommended_questions is null or recommended_questions >= 0),
  recommended_flashcards integer
    check (recommended_flashcards is null or recommended_flashcards >= 0),
  sort_order integer not null default 0,
  status text not null default 'pending'
    check (status in ('pending', 'in_progress', 'done', 'skipped', 'expired')),
  reason text,
  payload jsonb not null default '{}'::jsonb,
  expires_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

comment on table public.study_recommendations_user is
  'Recomendações/missões geradas pelo Learning Engine para o usuário (plano diário, próximo estudo, etc.).';

drop trigger if exists study_recommendations_user_set_updated_at
  on public.study_recommendations_user;
create trigger study_recommendations_user_set_updated_at
before update on public.study_recommendations_user
for each row execute function public.set_updated_at();

create index if not exists study_recommendations_user_lookup_idx
  on public.study_recommendations_user (
    user_id,
    user_contest_id,
    recommendation_date desc,
    kind,
    sort_order
  );

create index if not exists study_recommendations_user_status_idx
  on public.study_recommendations_user (user_id, status, recommendation_date desc);

-- -----------------------------------------------------------------------------
-- 2) Métricas agregadas do Mentor (índice de preparação, domínio, etc.)
-- -----------------------------------------------------------------------------

create table if not exists public.learning_metrics (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  user_contest_id uuid not null references public.user_contests (id) on delete cascade,
  metric_date date not null default (timezone('utc', now()))::date,
  preparation_index numeric(5, 2) not null default 0
    check (preparation_index >= 0 and preparation_index <= 100),
  mastery_average numeric(5, 2) not null default 0
    check (mastery_average >= 0 and mastery_average <= 100),
  daily_goal_completion numeric(5, 2) not null default 0
    check (daily_goal_completion >= 0 and daily_goal_completion <= 100),
  review_completion numeric(5, 2) not null default 0
    check (review_completion >= 0 and review_completion <= 100),
  estimated_completion_date date,
  completion_percent numeric(5, 2) not null default 0
    check (completion_percent >= 0 and completion_percent <= 100),
  accuracy_percent numeric(5, 2) not null default 0
    check (accuracy_percent >= 0 and accuracy_percent <= 100),
  regularity_score numeric(5, 2) not null default 0
    check (regularity_score >= 0 and regularity_score <= 100),
  mission_completion numeric(5, 2) not null default 0
    check (mission_completion >= 0 and mission_completion <= 100),
  days_remaining integer,
  streak_days integer not null default 0 check (streak_days >= 0),
  analysis_summary text,
  analysis_headline text,
  strong_subjects jsonb not null default '[]'::jsonb,
  weak_subjects jsonb not null default '[]'::jsonb,
  recommendation_text text,
  metrics_payload jsonb not null default '{}'::jsonb,
  computed_at timestamptz not null default timezone('utc', now()),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint learning_metrics_user_contest_day_uq
    unique (user_id, user_contest_id, metric_date)
);

comment on table public.learning_metrics is
  'Snapshot diário das métricas do Learning Engine: preparação, domínio, revisões e previsão.';

comment on column public.learning_metrics.preparation_index is
  'Índice de Preparação 0–100 (nível de preparação atual; NÃO é chance de aprovação).';

drop trigger if exists learning_metrics_set_updated_at on public.learning_metrics;
create trigger learning_metrics_set_updated_at
before update on public.learning_metrics
for each row execute function public.set_updated_at();

create index if not exists learning_metrics_user_contest_idx
  on public.learning_metrics (user_id, user_contest_id, metric_date desc);

-- -----------------------------------------------------------------------------
-- 3) Extensão de study_sessions (tabela já existente desde o schema inicial)
-- -----------------------------------------------------------------------------

alter table public.study_sessions
  add column if not exists user_contest_id uuid
    references public.user_contests (id) on delete set null;

alter table public.study_sessions
  add column if not exists contest_topic_id uuid;

alter table public.study_sessions
  add column if not exists contest_subtopic_id uuid;

alter table public.study_sessions
  add column if not exists recommendation_id uuid
    references public.study_recommendations_user (id) on delete set null;

alter table public.study_sessions
  add column if not exists source text
    check (source is null or source in ('manual', 'recommended', 'mission', 'review'));

alter table public.study_sessions
  add column if not exists target_questions integer
    check (target_questions is null or target_questions >= 0);

alter table public.study_sessions
  add column if not exists target_flashcards integer
    check (target_flashcards is null or target_flashcards >= 0);

comment on column public.study_sessions.source is
  'Origem da sessão no Learning Engine: manual, recommended, mission ou review.';

create index if not exists study_sessions_recommendation_idx
  on public.study_sessions (recommendation_id)
  where recommendation_id is not null;

create index if not exists study_sessions_contest_topic_idx
  on public.study_sessions (contest_topic_id)
  where contest_topic_id is not null;

-- -----------------------------------------------------------------------------
-- 4) RLS
-- -----------------------------------------------------------------------------

alter table public.study_recommendations_user enable row level security;
alter table public.learning_metrics enable row level security;

drop policy if exists "study_recommendations_user_all_own"
  on public.study_recommendations_user;
create policy "study_recommendations_user_all_own"
  on public.study_recommendations_user for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "learning_metrics_all_own" on public.learning_metrics;
create policy "learning_metrics_all_own"
  on public.learning_metrics for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
