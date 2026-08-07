-- =============================================================================
-- Knowledge Layer — PR-SR-02 Physical Persistence kl_search
-- Planta física: KL-03.3 §7.7–7.8 · KL-SR-01 §4 · AV-SR-01
-- =============================================================================
-- Escopo:
--   schema: kl_search (derivado / reconstruível)
--   estruturas: embedding, search_index
-- Fora de escopo:
--   vetores reais, indexação, ranking, lexical/semantic search
--   Retrieval, Context Assembly, Consumers, Intelligence
--   alteração de kl_core / kl_processing (Foundation Runtime congelada)
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1) Schema derivado (KL-03.3 §3 · KL-SR-01 §4)
-- -----------------------------------------------------------------------------

create schema if not exists kl_search;

comment on schema kl_search is
  'Knowledge Layer — Knowledge Search (derivado). Embedding / search_index regeneráveis. Nunca verdade canônica.';

-- -----------------------------------------------------------------------------
-- 2) kl_search.embedding — derivado por Chunk (D)
--    Identidade + referências + estado + metadados.
--    Sem vetor real nesta PR (payload semântico = PR-SR-03).
-- -----------------------------------------------------------------------------

create table kl_search.embedding (
  embedding_id uuid primary key default gen_random_uuid(),
  chunk_id uuid not null references kl_core.chunk (chunk_id),
  semantic_space text,
  model_ref text,
  status text not null default 'pending'
    check (status in ('pending', 'active', 'obsolete')),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

comment on table kl_search.embedding is
  'KL-03.3 §7.7 — Derivado reconstruível por Chunk. Regeneração = novo registro + obsolete; descarte sem apagar Chunk.';
comment on column kl_search.embedding.embedding_id is
  'Identificador estável do Embedding (PK).';
comment on column kl_search.embedding.chunk_id is
  'FK obrigatória → kl_core.chunk. Nunca Document; nunca Asset.';
comment on column kl_search.embedding.semantic_space is
  'Espaço semântico / geração conceitual (metadado). Sem vetor nesta PR.';
comment on column kl_search.embedding.model_ref is
  'Referência opaca de modelo (metadado). Sem acoplamento a vendor.';
comment on column kl_search.embedding.status is
  'pending → active → obsolete (elegível a purge). Sem soft-delete canônico (deleted_at).';
comment on column kl_search.embedding.metadata is
  'Metadados estruturais. Payload vetorial real permanece fora desta PR.';

create index embedding_chunk_id_idx on kl_search.embedding (chunk_id);
create index embedding_status_idx on kl_search.embedding (status);
create index embedding_semantic_space_idx
  on kl_search.embedding (semantic_space)
  where semantic_space is not null;

-- No máximo um Embedding active por (chunk, semantic_space).
-- Regeneração cria novo registro e marca o anterior obsolete (PR-SR-03).
create unique index embedding_active_chunk_space_uq
  on kl_search.embedding (
    chunk_id,
    coalesce(semantic_space, '')
  )
  where status = 'active';

drop trigger if exists embedding_set_updated_at on kl_search.embedding;
create trigger embedding_set_updated_at
before update on kl_search.embedding
for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 3) kl_search.search_index — projeção de recuperação por Scope (D)
--    Estrutura apenas. Sem payload de índice / ranking nesta PR.
-- -----------------------------------------------------------------------------

create table kl_search.search_index (
  search_index_id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references kl_core.workspace (workspace_id),
  scope text,
  version_id uuid not null references kl_core.version (version_id),
  document_id uuid not null references kl_core.document (document_id),
  chunk_id uuid references kl_core.chunk (chunk_id),
  view_type text not null default 'structural'
    check (view_type in ('lexical', 'filtered', 'structural')),
  index_generation text,
  status text not null default 'pending'
    check (status in ('pending', 'active', 'obsolete')),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

comment on table kl_search.search_index is
  'KL-03.3 §7.8 — Knowledge Index físico. Derivado reconstruível por Scope/Version. Nunca verdade canônica.';
comment on column kl_search.search_index.search_index_id is
  'Identificador estável do Search Index (PK).';
comment on column kl_search.search_index.workspace_id is
  'Eixo de posse/visibilidade (FK → kl_core.workspace).';
comment on column kl_search.search_index.scope is
  'Eixo de Scope (texto). Filtra superfície ativa conceitualmente.';
comment on column kl_search.search_index.version_id is
  'Referência por identidade → Version canônica (rebuild alvo).';
comment on column kl_search.search_index.document_id is
  'Referência por identidade → Document canônico no Scope.';
comment on column kl_search.search_index.chunk_id is
  'Referência opcional por identidade → Chunk projetado (entrada). Nula = geração/versão.';
comment on column kl_search.search_index.view_type is
  'Tipo de visão conceitual: lexical | filtered | structural. Sem engine nesta PR.';
comment on column kl_search.search_index.index_generation is
  'Geração/versão de rebuild. Novo rebuild = nova geração; obsolete da anterior.';
comment on column kl_search.search_index.status is
  'pending → active → obsolete (elegível a purge/descarte). Sem deleted_at canônico.';
comment on column kl_search.search_index.metadata is
  'Metadados estruturais. Payload de projeção real permanece fora desta PR.';

create index search_index_workspace_id_idx
  on kl_search.search_index (workspace_id);
create index search_index_version_id_idx
  on kl_search.search_index (version_id);
create index search_index_document_id_idx
  on kl_search.search_index (document_id);
create index search_index_chunk_id_idx
  on kl_search.search_index (chunk_id)
  where chunk_id is not null;
create index search_index_status_idx on kl_search.search_index (status);
create index search_index_generation_idx
  on kl_search.search_index (index_generation)
  where index_generation is not null;

-- Uma projeção active por (version, view_type, scope, chunk-or-generation).
create unique index search_index_active_projection_uq
  on kl_search.search_index (
    version_id,
    view_type,
    coalesce(scope, ''),
    coalesce(chunk_id, '00000000-0000-0000-0000-000000000000'::uuid)
  )
  where status = 'active';

drop trigger if exists search_index_set_updated_at on kl_search.search_index;
create trigger search_index_set_updated_at
before update on kl_search.search_index
for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 4) Isolamento de API (derivado — sem superfície pública)
-- -----------------------------------------------------------------------------
-- Schema kl_search não é exposto via PostgREST (API pública = public).
-- Grants mínimos: apenas papéis de serviço/plataforma.
-- -----------------------------------------------------------------------------

revoke all on schema kl_search from public;

grant usage on schema kl_search to postgres, service_role;
grant all on all tables in schema kl_search to postgres, service_role;

alter default privileges in schema kl_search
  grant all on tables to postgres, service_role;
