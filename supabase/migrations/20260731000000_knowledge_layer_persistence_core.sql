-- =============================================================================
-- Knowledge Layer — PR-KL-02 Physical Persistence Core
-- Planta física: KL-03.3 (PHYSICAL_PERSISTENCE_MODEL.md)
-- =============================================================================
-- Escopo:
--   schemas: kl_core (canônico), kl_processing (operacional)
--   estruturas: workspace, source, document, version, asset, chunk, ingestion_job
-- Fora de escopo:
--   kl_search, kl_intelligence, kl_publication, kl_admin, kl_cache
--   derivados de busca, índice derivado, pipeline visual, Search/Retrieval/Intelligence runtime
-- =============================================================================

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1) Schemas (KL-03.3 §3)
-- -----------------------------------------------------------------------------

create schema if not exists kl_core;
create schema if not exists kl_processing;

comment on schema kl_core is
  'Knowledge Layer — Knowledge Core (canônico). Verdade: workspace/source/document/version/asset/chunk.';
comment on schema kl_processing is
  'Knowledge Layer — Knowledge Processing (operacional). Processo: ingestion_job. Não é verdade de conteúdo.';

-- -----------------------------------------------------------------------------
-- 2) kl_core.workspace — fronteira de posse (C)
-- -----------------------------------------------------------------------------

create table kl_core.workspace (
  workspace_id uuid primary key default gen_random_uuid(),
  name text not null,
  status text not null default 'active'
    check (status in ('active', 'suspended', 'archived')),
  scope text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  deleted_at timestamptz
);

comment on table kl_core.workspace is
  'KL-03.3 §7.12 — Fronteira de posse/visibilidade. Aggregate Root Workspace.';
comment on column kl_core.workspace.workspace_id is
  'Identificador estável do Workspace (PK).';
comment on column kl_core.workspace.deleted_at is
  'Soft delete (nulo = ativo). Hard delete não é fluxo padrão.';

drop trigger if exists workspace_set_updated_at on kl_core.workspace;
create trigger workspace_set_updated_at
before update on kl_core.workspace
for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 3) kl_core.source — procedência (C)
-- -----------------------------------------------------------------------------

create table kl_core.source (
  source_id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references kl_core.workspace (workspace_id),
  source_type text not null,
  confidence numeric(5, 4)
    check (confidence is null or (confidence >= 0 and confidence <= 1)),
  usage_policy jsonb not null default '{}'::jsonb,
  status text not null default 'active'
    check (status in ('active', 'discontinued')),
  provenance_metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  deleted_at timestamptz
);

comment on table kl_core.source is
  'KL-03.3 §7.1 — Origem rastreável. Aggregate Root Source. Não embute Documents.';
comment on column kl_core.source.source_type is
  'VO Source Type (texto aberto; catálogo fino deferido a KL-06).';
comment on column kl_core.source.status is
  'ativa/descontinuada: descontinuada bloqueia nova ingestão (regra de escrita futura).';

create index source_workspace_id_idx on kl_core.source (workspace_id);

drop trigger if exists source_set_updated_at on kl_core.source;
create trigger source_set_updated_at
before update on kl_core.source
for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 4) kl_core.document — unidade lógica (C)
--    current_version_id FK adicionado após version (ciclo document ↔ version)
-- -----------------------------------------------------------------------------

create table kl_core.document (
  document_id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references kl_core.workspace (workspace_id),
  source_id uuid not null references kl_core.source (source_id),
  current_version_id uuid,
  title text not null,
  document_type text not null,
  scope text,
  publication_state text not null default 'draft'
    check (publication_state in (
      'draft',
      'processing',
      'ready',
      'deprecated',
      'deleted'
    )),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  deleted_at timestamptz
);

comment on table kl_core.document is
  'KL-03.3 §7.2 — Unidade lógica de material. Aggregate Root Document. Nunca armazena bytes/Chunks/Embeddings.';
comment on column kl_core.document.workspace_id is
  'FK obrigatória — posse (Workspace).';
comment on column kl_core.document.source_id is
  'FK obrigatória — procedência (Source).';
comment on column kl_core.document.current_version_id is
  'Papel 0..1:1 privilegiado (current). Cutover atualiza apenas este ponteiro.';
comment on column kl_core.document.document_type is
  'VO Document Type (texto aberto; catálogo fino deferido a KL-06).';
comment on column kl_core.document.publication_state is
  'Publication State do documento (estrutura mínima de publicação no canônico).';

create index document_workspace_id_idx on kl_core.document (workspace_id);
create index document_source_id_idx on kl_core.document (source_id);

drop trigger if exists document_set_updated_at on kl_core.document;
create trigger document_set_updated_at
before update on kl_core.document
for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 5) kl_core.version — instantâneo append-only (C)
-- -----------------------------------------------------------------------------

create table kl_core.version (
  version_id uuid primary key default gen_random_uuid(),
  document_id uuid not null references kl_core.document (document_id),
  version_number integer not null
    check (version_number >= 1),
  publication_state text not null default 'draft'
    check (publication_state in (
      'draft',
      'processing',
      'ready',
      'superseded',
      'deprecated'
    )),
  content_hash text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint version_document_number_uq unique (document_id, version_number)
);

comment on table kl_core.version is
  'KL-03.3 §7.3 — Instantâneo versionado. Aggregate Root Version. Append-only após ready.';
comment on column kl_core.version.version_number is
  'Número ordinal estável no Document. Unicidade (document_id, version_number).';
comment on column kl_core.version.content_hash is
  'Hash/checksum do instantâneo. Imutável após publication_state = ready (regra PR-KL-03).';
comment on column kl_core.version.publication_state is
  'Publication State da Version. ready congela conteúdo e Chunks.';
comment on column kl_core.version.updated_at is
  'Permitido para transição de estado; conteúdo/hash/chunks não mutam após ready.';

create index version_document_id_idx on kl_core.version (document_id);

drop trigger if exists version_set_updated_at on kl_core.version;
create trigger version_set_updated_at
before update on kl_core.version
for each row execute function public.set_updated_at();

-- FK diferida: document.current_version_id → version.version_id
alter table kl_core.document
  add constraint document_current_version_id_fkey
  foreign key (current_version_id)
  references kl_core.version (version_id);

create index document_current_version_id_idx
  on kl_core.document (current_version_id)
  where current_version_id is not null;

-- -----------------------------------------------------------------------------
-- 6) kl_core.chunk — fragmento citável sob Version (C)
-- -----------------------------------------------------------------------------

create table kl_core.chunk (
  chunk_id uuid primary key default gen_random_uuid(),
  version_id uuid not null references kl_core.version (version_id),
  content text not null,
  position integer not null
    check (position >= 0),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  constraint chunk_version_position_uq unique (version_id, position)
);

comment on table kl_core.chunk is
  'KL-03.3 §7.4 — Fragmento citável. Composição do Aggregate Version. Derivados de busca NÃO vivem em kl_core.';
comment on column kl_core.chunk.version_id is
  'FK obrigatória — Chunk só existe na Version.';
comment on column kl_core.chunk.position is
  'Chunk Position (VO Position). Unicidade posicional (version_id, position).';
comment on column kl_core.chunk.content is
  'Conteúdo textual/semântico preparado. Congela com Version ready.';

create index chunk_version_id_idx on kl_core.chunk (version_id);

-- -----------------------------------------------------------------------------
-- 7) kl_core.asset — origem física interna (C interno)
-- -----------------------------------------------------------------------------

create table kl_core.asset (
  asset_id uuid primary key default gen_random_uuid(),
  document_id uuid not null references kl_core.document (document_id),
  version_id uuid references kl_core.version (version_id),
  asset_type text not null,
  status text not null default 'received'
    check (status in ('received', 'in_use', 'retained', 'purged')),
  storage_ref text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

comment on table kl_core.asset is
  'KL-03.3 §7.12 — Origem física interna. Nunca superfície de consumo/Citation/Graph/Search.';
comment on column kl_core.asset.storage_ref is
  'Localizador opaco interno (não é path de domínio; sem acoplamento a vendor).';
comment on column kl_core.asset.asset_type is
  'VO Asset Type (texto aberto).';
comment on column kl_core.asset.status is
  'Ciclo interno: received → in_use → retained → purged (retenção fina = KL-09).';

create index asset_document_id_idx on kl_core.asset (document_id);
create index asset_version_id_idx on kl_core.asset (version_id);

drop trigger if exists asset_set_updated_at on kl_core.asset;
create trigger asset_set_updated_at
before update on kl_core.asset
for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 8) kl_processing.ingestion_job — processo operacional (O)
-- -----------------------------------------------------------------------------

create table kl_processing.ingestion_job (
  ingestion_job_id uuid primary key default gen_random_uuid(),
  version_id uuid not null references kl_core.version (version_id),
  document_id uuid not null references kl_core.document (document_id),
  source_id uuid not null references kl_core.source (source_id),
  asset_id uuid references kl_core.asset (asset_id),
  job_state text not null default 'started'
    check (job_state in ('started', 'processing', 'succeeded', 'failed')),
  failure_reason text,
  correlation_id text,
  started_at timestamptz not null default timezone('utc', now()),
  finished_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

comment on table kl_processing.ingestion_job is
  'KL-03.3 §7.6 — Job operacional de preparação. Não autoriza consumo; não é Aggregate canônico.';
comment on column kl_processing.ingestion_job.version_id is
  'FK N:1 → Version em preparação.';
comment on column kl_processing.ingestion_job.job_state is
  'started → processing → succeeded | failed. Falha não publica Version ready.';
comment on column kl_processing.ingestion_job.failure_reason is
  'Motivo de falha quando job_state = failed.';
comment on column kl_processing.ingestion_job.correlation_id is
  'Correlação de processo (auditoria/reprocessamento).';

create index ingestion_job_version_id_idx
  on kl_processing.ingestion_job (version_id);
create index ingestion_job_document_id_idx
  on kl_processing.ingestion_job (document_id);
create index ingestion_job_source_id_idx
  on kl_processing.ingestion_job (source_id);
create index ingestion_job_job_state_idx
  on kl_processing.ingestion_job (job_state);

drop trigger if exists ingestion_job_set_updated_at
  on kl_processing.ingestion_job;
create trigger ingestion_job_set_updated_at
before update on kl_processing.ingestion_job
for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 9) Isolamento de API (fundação — sem superfície pública)
-- -----------------------------------------------------------------------------
-- Schemas kl_* não são expostos via PostgREST (API pública = public).
-- Grants mínimos: apenas papéis de serviço/plataforma.
-- -----------------------------------------------------------------------------

revoke all on schema kl_core from public;
revoke all on schema kl_processing from public;

grant usage on schema kl_core to postgres, service_role;
grant usage on schema kl_processing to postgres, service_role;

grant all on all tables in schema kl_core to postgres, service_role;
grant all on all tables in schema kl_processing to postgres, service_role;

alter default privileges in schema kl_core
  grant all on tables to postgres, service_role;
alter default privileges in schema kl_processing
  grant all on tables to postgres, service_role;
