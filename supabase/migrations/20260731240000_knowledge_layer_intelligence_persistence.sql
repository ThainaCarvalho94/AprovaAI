-- =============================================================================
-- Knowledge Layer — PR-INT-02 Physical Persistence kl_intelligence
-- Planta física: KL-03.3 §3 / §7.9–7.12 · KL-INT-01 §15 · AV-INT-01
-- =============================================================================
-- Escopo:
--   schema: kl_intelligence (canônico organizacional + derivado)
--   estruturas: subject, topic, concept, relation, summary, graph_view
-- Fora de escopo:
--   Interpretation / Recommendation / Signals / Outcomes / Ranking
--   IA / Learning Engine / Mentor AI
--   Retrieval / Assembly / embeddings / search_index
--   alteração de kl_core / kl_processing / kl_search (Foundation + Search congelados)
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1) Schema Intelligence (KL-03.3 §3 · KL-INT-01 §15)
-- -----------------------------------------------------------------------------

create schema if not exists kl_intelligence;

comment on schema kl_intelligence is
  'Knowledge Layer — Knowledge Intelligence. Canônico organizacional (subject/topic/concept/relation) + derivados (summary/graph_view). Nunca verdade de conteúdo de kl_core. Nunca Outcomes/Signals.';

-- -----------------------------------------------------------------------------
-- 2) kl_intelligence.subject — matéria / área ampla (C org.)
-- -----------------------------------------------------------------------------

create table kl_intelligence.subject (
  subject_id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references kl_core.workspace (workspace_id),
  name text not null,
  status text not null default 'active'
    check (status in ('active', 'archived')),
  scope text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  deleted_at timestamptz
);

comment on table kl_intelligence.subject is
  'KL-03.3 §7.12 / Entity Catalog §3.9 — Matéria/área. Canônico organizacional. ≠ progresso do aluno.';
comment on column kl_intelligence.subject.subject_id is
  'Identificador estável do Subject (PK).';
comment on column kl_intelligence.subject.workspace_id is
  'FK → kl_core.workspace (posse/catálogo). Dependência unidirecional Intelligence → Foundation.';
comment on column kl_intelligence.subject.status is
  'active → archived. Soft delete via deleted_at.';
comment on column kl_intelligence.subject.deleted_at is
  'Soft delete (nulo = ativo). Hard delete não é fluxo padrão.';

create index subject_workspace_id_idx on kl_intelligence.subject (workspace_id);
create index subject_status_idx on kl_intelligence.subject (status);

drop trigger if exists subject_set_updated_at on kl_intelligence.subject;
create trigger subject_set_updated_at
before update on kl_intelligence.subject
for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 3) kl_intelligence.topic — assunto temático (C org.)
--    Subject → Topic 1:N (KL-03.3 §6)
-- -----------------------------------------------------------------------------

create table kl_intelligence.topic (
  topic_id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references kl_intelligence.subject (subject_id),
  name text not null,
  status text not null default 'active'
    check (status in ('active', 'merged', 'archived')),
  scope text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  deleted_at timestamptz
);

comment on table kl_intelligence.topic is
  'KL-03.3 §7.12 / Entity Catalog §3.8 — Assunto temático. Canônico organizacional. ≠ mastery LE.';
comment on column kl_intelligence.topic.topic_id is
  'Identificador estável do Topic (PK).';
comment on column kl_intelligence.topic.subject_id is
  'FK obrigatória → kl_intelligence.subject (Subject → Topic 1:N).';
comment on column kl_intelligence.topic.status is
  'active → merged/archived. Soft delete via deleted_at.';

create index topic_subject_id_idx on kl_intelligence.topic (subject_id);
create index topic_status_idx on kl_intelligence.topic (status);

drop trigger if exists topic_set_updated_at on kl_intelligence.topic;
create trigger topic_set_updated_at
before update on kl_intelligence.topic
for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 4) kl_intelligence.concept — unidade semântica atômica (C org.)
-- -----------------------------------------------------------------------------

create table kl_intelligence.concept (
  concept_id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references kl_core.workspace (workspace_id),
  name text not null,
  status text not null default 'active'
    check (status in ('active', 'merged', 'archived')),
  scope text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  deleted_at timestamptz
);

comment on table kl_intelligence.concept is
  'KL-03.3 §7.12 / Entity Catalog §3.10 — Unidade semântica reutilizável. ≠ Chunk; sem Asset.';
comment on column kl_intelligence.concept.concept_id is
  'Identificador estável do Concept (PK).';
comment on column kl_intelligence.concept.workspace_id is
  'FK → kl_core.workspace (eixo de posse/escopo).';
comment on column kl_intelligence.concept.status is
  'active → merged → archived. Soft delete via deleted_at.';

create index concept_workspace_id_idx on kl_intelligence.concept (workspace_id);
create index concept_status_idx on kl_intelligence.concept (status);

drop trigger if exists concept_set_updated_at on kl_intelligence.concept;
create trigger concept_set_updated_at
before update on kl_intelligence.concept
for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 5) kl_intelligence.relation — fato tipado entre identidades (C org.)
--    Endpoints polimórficos por identidade. Nunca Asset.
-- -----------------------------------------------------------------------------

create table kl_intelligence.relation (
  relation_id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references kl_core.workspace (workspace_id),
  relation_type text not null,
  source_entity_type text not null
    check (source_entity_type in (
      'subject',
      'topic',
      'concept',
      'document',
      'chunk',
      'collection'
    )),
  source_entity_id uuid not null,
  target_entity_type text not null
    check (target_entity_type in (
      'subject',
      'topic',
      'concept',
      'document',
      'chunk',
      'collection'
    )),
  target_entity_id uuid not null,
  confidence numeric(5, 4)
    check (confidence is null or (confidence >= 0 and confidence <= 1)),
  status text not null default 'active'
    check (status in ('active', 'invalidated', 'archived')),
  scope text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  deleted_at timestamptz,
  constraint relation_no_asset_endpoints check (
    source_entity_type <> 'asset' and target_entity_type <> 'asset'
  )
);

comment on table kl_intelligence.relation is
  'KL-03.3 §7.12 / Entity Catalog §3.11 — Aresta tipada. Fato canônico organizacional. Base do Graph View. Nunca aponta a Asset.';
comment on column kl_intelligence.relation.relation_id is
  'Identificador estável da Relation (PK).';
comment on column kl_intelligence.relation.relation_type is
  'VO Relation Type (texto aberto; catálogo fino deferido a KL-06).';
comment on column kl_intelligence.relation.source_entity_type is
  'Tipo do endpoint origem (polimórfico por identidade). Nunca asset.';
comment on column kl_intelligence.relation.source_entity_id is
  'Identidade estável do endpoint origem (sem embutir payload).';
comment on column kl_intelligence.relation.target_entity_type is
  'Tipo do endpoint destino (polimórfico por identidade). Nunca asset.';
comment on column kl_intelligence.relation.target_entity_id is
  'Identidade estável do endpoint destino (sem embutir payload).';
comment on column kl_intelligence.relation.status is
  'active → invalidated/archived. Soft delete via deleted_at.';

create index relation_workspace_id_idx on kl_intelligence.relation (workspace_id);
create index relation_source_entity_idx
  on kl_intelligence.relation (source_entity_type, source_entity_id);
create index relation_target_entity_idx
  on kl_intelligence.relation (target_entity_type, target_entity_id);
create index relation_type_idx on kl_intelligence.relation (relation_type);
create index relation_status_idx on kl_intelligence.relation (status);

drop trigger if exists relation_set_updated_at on kl_intelligence.relation;
create trigger relation_set_updated_at
before update on kl_intelligence.relation
for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 6) kl_intelligence.summary — síntese derivada (D)
--    Âncoras a Citations por identidade (kl_publication ainda deferido — sem FK).
--    Sem texto sintético / IA nesta PR (estrutura / identidade / estado / metadados).
-- -----------------------------------------------------------------------------

create table kl_intelligence.summary (
  summary_id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references kl_core.workspace (workspace_id),
  scope text,
  generation text,
  status text not null default 'pending'
    check (status in ('pending', 'active', 'superseded', 'archived', 'obsolete')),
  citation_anchor_ids uuid[] not null default '{}'::uuid[],
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

comment on table kl_intelligence.summary is
  'KL-03.3 §7.9 — Derivado regenerável ancorado em Citations. Nunca substitui Document. Nunca em kl_core.';
comment on column kl_intelligence.summary.summary_id is
  'Identificador estável do Summary (PK).';
comment on column kl_intelligence.summary.workspace_id is
  'Eixo de posse/visibilidade (FK → kl_core.workspace).';
comment on column kl_intelligence.summary.scope is
  'Scope da projeção derivada (obrigatório em consumo — metadado estrutural).';
comment on column kl_intelligence.summary.generation is
  'Geração/versão da síntese. Nova síntese = novo registro ou superseded.';
comment on column kl_intelligence.summary.status is
  'pending → active → superseded/archived/obsolete. Sem deleted_at canônico (descarte/obsolete).';
comment on column kl_intelligence.summary.citation_anchor_ids is
  'Âncoras por identidade a Citations (uuid[]). Sem FK — kl_publication deferido. Payload sintético fora desta PR.';
comment on column kl_intelligence.summary.metadata is
  'Metadados estruturais. Texto sintético / IA permanece fora desta PR.';

create index summary_workspace_id_idx on kl_intelligence.summary (workspace_id);
create index summary_status_idx on kl_intelligence.summary (status);
create index summary_generation_idx
  on kl_intelligence.summary (generation)
  where generation is not null;

drop trigger if exists summary_set_updated_at on kl_intelligence.summary;
create trigger summary_set_updated_at
before update on kl_intelligence.summary
for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 7) kl_intelligence.graph_view — projeção relacional (D)
--    Fato permanece em relation; graph_view é regenerável.
--    Sem payload de grafo / ranking nesta PR.
-- -----------------------------------------------------------------------------

create table kl_intelligence.graph_view (
  graph_view_id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references kl_core.workspace (workspace_id),
  scope text,
  generation text,
  status text not null default 'pending'
    check (status in ('pending', 'active', 'obsolete')),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

comment on table kl_intelligence.graph_view is
  'KL-03.3 §7.10 — Projeção derivada a partir de Relations. Reconstruível. Nunca embute Graph no Aggregate Version. Nunca aponta a Asset.';
comment on column kl_intelligence.graph_view.graph_view_id is
  'Identificador estável do Graph View (PK).';
comment on column kl_intelligence.graph_view.workspace_id is
  'Eixo de posse/visibilidade (FK → kl_core.workspace).';
comment on column kl_intelligence.graph_view.scope is
  'Scope da projeção.';
comment on column kl_intelligence.graph_view.generation is
  'Geração/versão de rebuild. Novo rebuild = nova geração; obsolete da anterior.';
comment on column kl_intelligence.graph_view.status is
  'pending → active → obsolete (elegível a purge/descarte). Sem deleted_at canônico.';
comment on column kl_intelligence.graph_view.metadata is
  'Metadados estruturais. Payload de projeção real permanece fora desta PR.';

create index graph_view_workspace_id_idx
  on kl_intelligence.graph_view (workspace_id);
create index graph_view_status_idx on kl_intelligence.graph_view (status);
create index graph_view_generation_idx
  on kl_intelligence.graph_view (generation)
  where generation is not null;

-- Uma projeção active por (workspace, scope, generation-or-null).
create unique index graph_view_active_projection_uq
  on kl_intelligence.graph_view (
    workspace_id,
    coalesce(scope, ''),
    coalesce(generation, '')
  )
  where status = 'active';

drop trigger if exists graph_view_set_updated_at on kl_intelligence.graph_view;
create trigger graph_view_set_updated_at
before update on kl_intelligence.graph_view
for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 8) Isolamento de API (sem superfície pública)
-- -----------------------------------------------------------------------------
-- Schema kl_intelligence não é exposto via PostgREST (API pública = public).
-- Grants mínimos: apenas papéis de serviço/plataforma.
-- -----------------------------------------------------------------------------

revoke all on schema kl_intelligence from public;

grant usage on schema kl_intelligence to postgres, service_role;
grant all on all tables in schema kl_intelligence to postgres, service_role;

alter default privileges in schema kl_intelligence
  grant all on tables to postgres, service_role;
