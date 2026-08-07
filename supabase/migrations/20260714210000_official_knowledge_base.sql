-- =============================================================================
-- Base Oficial de Conhecimento
--
-- Hierarquia (catálogo compartilhado — sem progresso de usuário):
--   official_areas
--     → official_subjects          (já existia no módulo de concursos; evolui)
--       → official_topics          (Assunto)
--         → official_subtopics     (Subassunto)
--           → learning_objectives
--           → official_resources   (vídeo, PDF, resumo, questão, flashcard, etc.)
--           → study_recommendations
--
-- Progresso do usuário (isolado):
--   user_subtopic_progress
--
-- Não altera telas, UI nem RPCs existentes. Mantém compatibilidade com
-- official_subjects.area (texto) e official_subject_weights.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Enums
-- -----------------------------------------------------------------------------

do $$
begin
  if not exists (select 1 from pg_type where typname = 'official_resource_kind') then
    create type public.official_resource_kind as enum (
      'video',
      'audio',
      'pdf',
      'article',
      'link',
      'summary',
      'question',
      'flashcard',
      'legislation',
      'jurisprudence',
      'other'
    );
  end if;

  if not exists (select 1 from pg_type where typname = 'study_recommendation_kind') then
    create type public.study_recommendation_kind as enum (
      'prerequisite',
      'next',
      'reinforce',
      'deepen',
      'review',
      'related'
    );
  end if;

  if not exists (select 1 from pg_type where typname = 'subtopic_progress_status') then
    create type public.subtopic_progress_status as enum (
      'not_started',
      'in_progress',
      'completed',
      'mastered'
    );
  end if;
end $$;

-- -----------------------------------------------------------------------------
-- 1) Áreas oficiais
-- -----------------------------------------------------------------------------

create table if not exists public.official_areas (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null unique,
  description text,
  icon_key text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

comment on table public.official_areas is
  'Áreas da Base Oficial (ex.: Básico, Jurídico, Específico). Sem progresso de usuário.';

drop trigger if exists official_areas_set_updated_at on public.official_areas;
create trigger official_areas_set_updated_at
before update on public.official_areas
for each row execute function public.set_updated_at();

create index if not exists official_areas_active_sort_idx
  on public.official_areas (is_active, sort_order);

-- -----------------------------------------------------------------------------
-- 2) Evoluir official_subjects (já existe) para a hierarquia
-- -----------------------------------------------------------------------------

do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public'
      and table_name = 'official_subjects'
      and column_name = 'official_area_id'
  ) then
    alter table public.official_subjects
      add column official_area_id uuid
        references public.official_areas (id) on delete set null;
  end if;

  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public'
      and table_name = 'official_subjects'
      and column_name = 'sort_order'
  ) then
    alter table public.official_subjects
      add column sort_order integer not null default 0;
  end if;

  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public'
      and table_name = 'official_subjects'
      and column_name = 'catalog_subject_id'
  ) then
    alter table public.official_subjects
      add column catalog_subject_id uuid
        references public.subjects (id) on delete set null;
  end if;

  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public'
      and table_name = 'official_subjects'
      and column_name = 'metadata'
  ) then
    alter table public.official_subjects
      add column metadata jsonb not null default '{}'::jsonb;
  end if;
end $$;

comment on table public.official_subjects is
  'Matérias da Base Oficial. Usadas pelo catálogo de concursos e pela árvore de conhecimento.';
comment on column public.official_subjects.area is
  'Rótulo legado de área (texto). Preferir official_area_id na Base Oficial.';
comment on column public.official_subjects.official_area_id is
  'FK para official_areas (hierarquia Área → Matéria).';
comment on column public.official_subjects.catalog_subject_id is
  'Ponte opcional para public.subjects (catálogo legado da UI de Matérias).';

create index if not exists official_subjects_area_id_idx
  on public.official_subjects (official_area_id, sort_order);
create index if not exists official_subjects_active_sort_idx
  on public.official_subjects (is_active, sort_order);
create index if not exists official_subjects_catalog_idx
  on public.official_subjects (catalog_subject_id)
  where catalog_subject_id is not null;

-- Backfill: áreas a partir dos rótulos já usados em official_subjects.area
insert into public.official_areas (slug, name, sort_order, icon_key)
select
  coalesce(public.slugify(os.area), 'area-' || substr(md5(os.area), 1, 8)),
  os.area,
  case lower(os.area)
    when 'básico' then 10
    when 'basico' then 10
    when 'jurídico' then 20
    when 'juridico' then 20
    when 'específico' then 30
    when 'especifico' then 30
    when 'institucional' then 40
    else 100
  end,
  case lower(os.area)
    when 'básico' then 'book-open'
    when 'basico' then 'book-open'
    when 'jurídico' then 'scale'
    when 'juridico' then 'scale'
    when 'específico' then 'briefcase'
    when 'especifico' then 'briefcase'
    when 'institucional' then 'landmark'
    else 'folder'
  end
from (
  select distinct nullif(trim(area), '') as area
  from public.official_subjects
  where area is not null
) os
where os.area is not null
on conflict (slug) do nothing;

update public.official_subjects os
set official_area_id = oa.id
from public.official_areas oa
where os.official_area_id is null
  and nullif(trim(os.area), '') is not null
  and (
    oa.slug = public.slugify(os.area)
    or lower(oa.name) = lower(trim(os.area))
  );

-- Ponte slug → catálogo legado public.subjects
update public.official_subjects os
set catalog_subject_id = s.id
from public.subjects s
where os.catalog_subject_id is null
  and s.slug = os.slug;

-- -----------------------------------------------------------------------------
-- 3) Assuntos oficiais (topics)
-- -----------------------------------------------------------------------------

create table if not exists public.official_topics (
  id uuid primary key default gen_random_uuid(),
  official_subject_id uuid not null
    references public.official_subjects (id) on delete cascade,
  slug text not null,
  name text not null,
  description text,
  sort_order integer not null default 0,
  estimated_minutes integer
    check (estimated_minutes is null or estimated_minutes > 0),
  is_active boolean not null default true,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (official_subject_id, slug)
);

comment on table public.official_topics is
  'Assuntos (topics) da Base Oficial, filhos de uma matéria oficial.';

drop trigger if exists official_topics_set_updated_at on public.official_topics;
create trigger official_topics_set_updated_at
before update on public.official_topics
for each row execute function public.set_updated_at();

create index if not exists official_topics_subject_idx
  on public.official_topics (official_subject_id, sort_order);
create index if not exists official_topics_active_idx
  on public.official_topics (is_active)
  where is_active;

-- -----------------------------------------------------------------------------
-- 4) Subassuntos oficiais (subtopics)
-- -----------------------------------------------------------------------------

create table if not exists public.official_subtopics (
  id uuid primary key default gen_random_uuid(),
  official_topic_id uuid not null
    references public.official_topics (id) on delete cascade,
  slug text not null,
  name text not null,
  description text,
  sort_order integer not null default 0,
  difficulty public.difficulty_level not null default 'medium',
  estimated_minutes integer
    check (estimated_minutes is null or estimated_minutes > 0),
  is_active boolean not null default true,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (official_topic_id, slug)
);

comment on table public.official_subtopics is
  'Subassuntos da Base Oficial. Unidade de estudo para IA, estatísticas e progresso.';

drop trigger if exists official_subtopics_set_updated_at on public.official_subtopics;
create trigger official_subtopics_set_updated_at
before update on public.official_subtopics
for each row execute function public.set_updated_at();

create index if not exists official_subtopics_topic_idx
  on public.official_subtopics (official_topic_id, sort_order);
create index if not exists official_subtopics_active_idx
  on public.official_subtopics (is_active, difficulty)
  where is_active;

-- -----------------------------------------------------------------------------
-- 5) Objetivos de aprendizagem
-- -----------------------------------------------------------------------------

create table if not exists public.learning_objectives (
  id uuid primary key default gen_random_uuid(),
  official_subtopic_id uuid not null
    references public.official_subtopics (id) on delete cascade,
  code text,
  title text not null,
  description text,
  bloom_level smallint
    check (bloom_level is null or bloom_level between 1 and 6),
  sort_order integer not null default 0,
  is_active boolean not null default true,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (official_subtopic_id, title)
);

comment on table public.learning_objectives is
  'Objetivos de aprendizagem de um subassunto. Sem progresso de usuário.';
comment on column public.learning_objectives.bloom_level is
  'Nível da taxonomia de Bloom (1=lembrar … 6=criar), opcional.';
comment on column public.learning_objectives.code is
  'Código estável opcional (ex.: DC-01.02) para edital/IA.';

drop trigger if exists learning_objectives_set_updated_at on public.learning_objectives;
create trigger learning_objectives_set_updated_at
before update on public.learning_objectives
for each row execute function public.set_updated_at();

create index if not exists learning_objectives_subtopic_idx
  on public.learning_objectives (official_subtopic_id, sort_order);
create index if not exists learning_objectives_active_idx
  on public.learning_objectives (is_active)
  where is_active;

-- -----------------------------------------------------------------------------
-- 6) Recursos oficiais (vídeo, PDF, resumo, questão, flashcard, …)
-- -----------------------------------------------------------------------------

create table if not exists public.official_resources (
  id uuid primary key default gen_random_uuid(),
  official_subtopic_id uuid
    references public.official_subtopics (id) on delete cascade,
  learning_objective_id uuid
    references public.learning_objectives (id) on delete set null,
  kind public.official_resource_kind not null default 'other',
  title text not null,
  description text,
  body text,
  url text,
  question_id uuid
    references public.questions (id) on delete set null,
  flashcard_id uuid
    references public.flashcards (id) on delete set null,
  source_label text,
  duration_minutes integer
    check (duration_minutes is null or duration_minutes > 0),
  sort_order integer not null default 0,
  is_active boolean not null default true,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint official_resources_parent_chk check (
    official_subtopic_id is not null
    or learning_objective_id is not null
  ),
  constraint official_resources_question_kind_chk check (
    question_id is null or kind = 'question'
  ),
  constraint official_resources_flashcard_kind_chk check (
    flashcard_id is null or kind = 'flashcard'
  ),
  constraint official_resources_summary_body_chk check (
    kind <> 'summary' or body is not null or url is not null
  )
);

comment on table public.official_resources is
  'Recursos da Base Oficial (vídeo, PDF, resumo, questão, flashcard, etc.). Sem progresso.';
comment on column public.official_resources.body is
  'Conteúdo textual (ex.: resumo). Preferido a url para kind=summary.';
comment on column public.official_resources.question_id is
  'Vínculo opcional com public.questions quando kind=question.';
comment on column public.official_resources.flashcard_id is
  'Vínculo opcional com public.flashcards quando kind=flashcard.';

drop trigger if exists official_resources_set_updated_at on public.official_resources;
create trigger official_resources_set_updated_at
before update on public.official_resources
for each row execute function public.set_updated_at();

create index if not exists official_resources_subtopic_idx
  on public.official_resources (official_subtopic_id, sort_order)
  where official_subtopic_id is not null;
create index if not exists official_resources_objective_idx
  on public.official_resources (learning_objective_id, sort_order)
  where learning_objective_id is not null;
create index if not exists official_resources_kind_idx
  on public.official_resources (kind, is_active);
create index if not exists official_resources_question_idx
  on public.official_resources (question_id)
  where question_id is not null;
create index if not exists official_resources_flashcard_idx
  on public.official_resources (flashcard_id)
  where flashcard_id is not null;

-- Garante coerência: se só houver objective, preenche subtopic pai
create or replace function public.tg_official_resources_fill_subtopic()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.official_subtopic_id is null and new.learning_objective_id is not null then
    select lo.official_subtopic_id
    into new.official_subtopic_id
    from public.learning_objectives lo
    where lo.id = new.learning_objective_id;
  end if;

  if new.learning_objective_id is not null
     and new.official_subtopic_id is not null then
    if not exists (
      select 1
      from public.learning_objectives lo
      where lo.id = new.learning_objective_id
        and lo.official_subtopic_id = new.official_subtopic_id
    ) then
      raise exception
        'learning_objective_id (%) não pertence ao official_subtopic_id (%).',
        new.learning_objective_id, new.official_subtopic_id;
    end if;
  end if;

  return new;
end;
$$;

comment on function public.tg_official_resources_fill_subtopic() is
  'Preenche official_subtopic_id a partir do objetivo e valida o relacionamento.';

drop trigger if exists official_resources_fill_subtopic on public.official_resources;
create trigger official_resources_fill_subtopic
before insert or update on public.official_resources
for each row execute function public.tg_official_resources_fill_subtopic();

-- -----------------------------------------------------------------------------
-- 7) Recomendações de estudo (grafo de conteúdo — sem usuário)
-- -----------------------------------------------------------------------------

create table if not exists public.study_recommendations (
  id uuid primary key default gen_random_uuid(),
  kind public.study_recommendation_kind not null default 'next',
  from_subtopic_id uuid
    references public.official_subtopics (id) on delete cascade,
  from_learning_objective_id uuid
    references public.learning_objectives (id) on delete cascade,
  to_subtopic_id uuid
    references public.official_subtopics (id) on delete cascade,
  to_learning_objective_id uuid
    references public.learning_objectives (id) on delete cascade,
  to_resource_id uuid
    references public.official_resources (id) on delete cascade,
  title text,
  reason text,
  priority smallint not null default 3
    check (priority between 1 and 5),
  sort_order integer not null default 0,
  is_active boolean not null default true,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint study_recommendations_from_chk check (
    from_subtopic_id is not null
    or from_learning_objective_id is not null
  ),
  constraint study_recommendations_to_chk check (
    to_subtopic_id is not null
    or to_learning_objective_id is not null
    or to_resource_id is not null
  )
);

comment on table public.study_recommendations is
  'Grafo de recomendações da Base Oficial (pré-requisito, próximo, reforço…). Sem usuário.';

drop trigger if exists study_recommendations_set_updated_at on public.study_recommendations;
create trigger study_recommendations_set_updated_at
before update on public.study_recommendations
for each row execute function public.set_updated_at();

create index if not exists study_recommendations_from_subtopic_idx
  on public.study_recommendations (from_subtopic_id, sort_order)
  where from_subtopic_id is not null;
create index if not exists study_recommendations_from_objective_idx
  on public.study_recommendations (from_learning_objective_id, sort_order)
  where from_learning_objective_id is not null;
create index if not exists study_recommendations_to_subtopic_idx
  on public.study_recommendations (to_subtopic_id)
  where to_subtopic_id is not null;
create index if not exists study_recommendations_to_resource_idx
  on public.study_recommendations (to_resource_id)
  where to_resource_id is not null;
create index if not exists study_recommendations_kind_idx
  on public.study_recommendations (kind, priority);

-- -----------------------------------------------------------------------------
-- 8) Progresso do usuário por subassunto (única tabela com user_id nesta migration)
-- -----------------------------------------------------------------------------

create table if not exists public.user_subtopic_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null
    references public.profiles (id) on delete cascade,
  official_subtopic_id uuid not null
    references public.official_subtopics (id) on delete cascade,
  status public.subtopic_progress_status not null default 'not_started',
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
  resources_completed integer not null default 0
    check (resources_completed >= 0),
  objectives_completed integer not null default 0
    check (objectives_completed >= 0),
  last_studied_at timestamptz,
  completed_at timestamptz,
  notes text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (user_id, official_subtopic_id),
  constraint user_subtopic_progress_correct_chk check (
    correct_answers <= questions_answered
  )
);

comment on table public.user_subtopic_progress is
  'Progresso privado do usuário por subassunto oficial. Isolado da Base Oficial.';

drop trigger if exists user_subtopic_progress_set_updated_at
  on public.user_subtopic_progress;
create trigger user_subtopic_progress_set_updated_at
before update on public.user_subtopic_progress
for each row execute function public.set_updated_at();

create or replace function public.tg_user_subtopic_progress_status()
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
        or new.resources_completed > 0 then
    new.status := 'in_progress';
    new.completed_at := null;
  else
    new.status := 'not_started';
    new.completed_at := null;
  end if;

  return new;
end;
$$;

comment on function public.tg_user_subtopic_progress_status() is
  'Deriva status/completed_at a partir dos contadores de domínio do usuário.';

drop trigger if exists user_subtopic_progress_derive_status
  on public.user_subtopic_progress;
create trigger user_subtopic_progress_derive_status
before insert or update of
  mastery_percent,
  hours_studied,
  questions_answered,
  flashcards_reviewed,
  resources_completed,
  status
on public.user_subtopic_progress
for each row execute function public.tg_user_subtopic_progress_status();

create index if not exists user_subtopic_progress_user_idx
  on public.user_subtopic_progress (user_id, last_studied_at desc nulls last);
create index if not exists user_subtopic_progress_subtopic_idx
  on public.user_subtopic_progress (official_subtopic_id);
create index if not exists user_subtopic_progress_status_idx
  on public.user_subtopic_progress (user_id, status);

-- -----------------------------------------------------------------------------
-- RLS
-- -----------------------------------------------------------------------------

alter table public.official_areas enable row level security;
alter table public.official_topics enable row level security;
alter table public.official_subtopics enable row level security;
alter table public.learning_objectives enable row level security;
alter table public.official_resources enable row level security;
alter table public.study_recommendations enable row level security;
alter table public.user_subtopic_progress enable row level security;

-- Catálogo oficial: leitura para autenticados; escrita só admin
drop policy if exists "official_areas_select_authenticated" on public.official_areas;
create policy "official_areas_select_authenticated"
  on public.official_areas for select to authenticated
  using (is_active or public.is_admin());

drop policy if exists "official_areas_write_admin" on public.official_areas;
create policy "official_areas_write_admin"
  on public.official_areas for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "official_topics_select_authenticated" on public.official_topics;
create policy "official_topics_select_authenticated"
  on public.official_topics for select to authenticated
  using (is_active or public.is_admin());

drop policy if exists "official_topics_write_admin" on public.official_topics;
create policy "official_topics_write_admin"
  on public.official_topics for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "official_subtopics_select_authenticated" on public.official_subtopics;
create policy "official_subtopics_select_authenticated"
  on public.official_subtopics for select to authenticated
  using (is_active or public.is_admin());

drop policy if exists "official_subtopics_write_admin" on public.official_subtopics;
create policy "official_subtopics_write_admin"
  on public.official_subtopics for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "learning_objectives_select_authenticated" on public.learning_objectives;
create policy "learning_objectives_select_authenticated"
  on public.learning_objectives for select to authenticated
  using (is_active or public.is_admin());

drop policy if exists "learning_objectives_write_admin" on public.learning_objectives;
create policy "learning_objectives_write_admin"
  on public.learning_objectives for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "official_resources_select_authenticated" on public.official_resources;
create policy "official_resources_select_authenticated"
  on public.official_resources for select to authenticated
  using (is_active or public.is_admin());

drop policy if exists "official_resources_write_admin" on public.official_resources;
create policy "official_resources_write_admin"
  on public.official_resources for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "study_recommendations_select_authenticated"
  on public.study_recommendations;
create policy "study_recommendations_select_authenticated"
  on public.study_recommendations for select to authenticated
  using (is_active or public.is_admin());

drop policy if exists "study_recommendations_write_admin" on public.study_recommendations;
create policy "study_recommendations_write_admin"
  on public.study_recommendations for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Progresso: somente o próprio usuário
drop policy if exists "user_subtopic_progress_all_own" on public.user_subtopic_progress;
create policy "user_subtopic_progress_all_own"
  on public.user_subtopic_progress for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- official_subjects já tem RLS do módulo de concursos; nada a recriar aqui.
