/**
 * knowledge_layer/repositories/kl-search.repository — acesso derivado.
 *
 * PR-SR-02: ownership físico de schema kl_search.
 * PR-SR-03: contratos de lifecycle Embedding (wiring; sem SQL / sem client).
 * PR-SR-04: contratos de lifecycle Search Index (wiring; sem SQL / sem client).
 *
 * Ownership: schema kl_search apenas.
 * Lê identidade canônica via FKs; nunca escreve kl_core / kl_processing.
 * Applications NÃO importam este módulo (Boundary Freeze).
 * Vetores / payloads de índice NÃO são superfície.
 */

import { KL_SEARCH_STRUCTURES } from '../constants/schemas'
import type {
  KlDerivedArtifactStatus,
  KlEmbeddingRow,
  KlSearchIndexRow,
  KlSearchIndexViewType,
} from '../types/persistence'

export type KlSearchRepositoryHandles = {
  embedding: KlEmbeddingRow
  search_index: KlSearchIndexRow
}

/** Entrada estrutural para schedule/rebuild (espelha port Search). */
export type KlEmbeddingScheduleInput = {
  embedding_id: string
  chunk_id: string
  /** Rastreabilidade; não é coluna física — vive em metadata. */
  version_id: string
  semantic_space: string | null
  model_ref?: string | null
  metadata?: Record<string, unknown>
}

/**
 * Contrato de lifecycle Embedding sobre kl_search.embedding.
 * Sem queries SQL nesta PR — binding de I/O permanece futuro.
 * Invariante: no máximo um `active` por (chunk_id, semantic_space).
 */
export type KlEmbeddingRepositoryContract = {
  insertPending(input: KlEmbeddingScheduleInput): KlEmbeddingRow
  findById(embedding_id: string): KlEmbeddingRow | null
  findActive(
    chunk_id: string,
    semantic_space: string | null,
  ): KlEmbeddingRow | null
  listByChunk(chunk_id: string): KlEmbeddingRow[]
  markGenerated(
    embedding_id: string,
    patch: { model_ref: string; metadata: Record<string, unknown> },
  ): KlEmbeddingRow
  activateExclusive(embedding_id: string): KlEmbeddingRow
  markObsolete(embedding_id: string): KlEmbeddingRow
}

/** Entrada estrutural para schedule/rebuild de Search Index. */
export type KlSearchIndexScheduleInput = {
  search_index_id: string
  workspace_id: string
  scope: string | null
  version_id: string
  document_id: string
  chunk_id: string | null
  view_type: KlSearchIndexViewType
  index_generation: string
  embedding_id: string
  metadata?: Record<string, unknown>
}

/**
 * Contrato de lifecycle Search Index sobre kl_search.search_index.
 * Sem queries SQL nesta PR — binding de I/O permanece futuro.
 * Invariante: no máximo um `active` por projeção
 * (version_id, view_type, scope, chunk_id).
 */
export type KlSearchIndexRepositoryContract = {
  insertPending(input: KlSearchIndexScheduleInput): KlSearchIndexRow
  findById(search_index_id: string): KlSearchIndexRow | null
  findActive(projection: {
    version_id: string
    view_type: KlSearchIndexViewType
    scope: string | null
    chunk_id: string | null
  }): KlSearchIndexRow | null
  listByVersion(version_id: string): KlSearchIndexRow[]
  markBuilt(
    search_index_id: string,
    patch: { metadata: Record<string, unknown> },
  ): KlSearchIndexRow
  activateExclusive(search_index_id: string): KlSearchIndexRow
  markObsolete(search_index_id: string): KlSearchIndexRow
}

export type KlSearchRepositoryContracts = {
  embedding: KlEmbeddingRepositoryContract
  search_index: KlSearchIndexRepositoryContract
}

export const KL_SEARCH_REPOSITORY_CONTRACTS = {
  embedding: [
    'insertPending',
    'findById',
    'findActive',
    'listByChunk',
    'markGenerated',
    'activateExclusive',
    'markObsolete',
  ] as const,
  search_index: [
    'insertPending',
    'findById',
    'findActive',
    'listByVersion',
    'markBuilt',
    'activateExclusive',
    'markObsolete',
  ] as const,
} as const

/**
 * Catálogo de ownership + contratos de lifecycle Embedding / Search Index.
 * Operações executáveis no Search Runtime via ports in-memory.
 * Nunca escreve kl_core. Nunca expõe vetores / payloads de índice.
 */
export const KL_SEARCH_REPOSITORY = {
  schema: 'kl_search' as const,
  class: 'derived' as const,
  structures: KL_SEARCH_STRUCTURES,
  status: 'embedding-and-index-lifecycle-contracts' as const,
  phase: 'PR-SR-04' as const,
  /** Lifecycle Embedding + Search Index contratados. */
  operations: 'embedding-and-index-lifecycle' as const,
  contracts: KL_SEARCH_REPOSITORY_CONTRACTS,
  readsCanonical: true as const,
  writesCanonical: false as const,
  writesProcessing: false as const,
  exposesVectors: false as const,
  exposesIndexPayload: false as const,
  exposesAsset: false as const,
  exposesPublicApi: false as const,
  discardDoesNotDeleteCanonical: true as const,
  /** Constraint física: embedding_active_chunk_space_uq */
  uniqueActivePerChunkSpace: true as const,
  /** Constraint física: search_index_active_projection_uq */
  uniqueActivePerProjection: true as const,
  allowedStatuses: ['pending', 'active', 'obsolete'] as const satisfies readonly KlDerivedArtifactStatus[],
} as const
