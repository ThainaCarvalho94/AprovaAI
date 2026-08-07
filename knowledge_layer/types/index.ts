/**
 * knowledge_layer/types — tipos internos do runtime.
 *
 * PR-KL-02: tipos estruturais de persistência (KL-03.3).
 * PR-SR-02: tipos derivados kl_search.
 * Tipos públicos futuros saem pelo barrel `@/knowledge_layer`.
 */

export type {
  KlAssetRow,
  KlAssetStatus,
  KlChunkRow,
  KlDerivedArtifactStatus,
  KlDocumentRow,
  KlEmbeddingRow,
  KlIngestionJobRow,
  KlIngestionJobState,
  KlPublicationStateDocument,
  KlPublicationStateVersion,
  KlSearchIndexRow,
  KlSearchIndexViewType,
  KlSourceRow,
  KlSourceStatus,
  KlVersionRow,
  KlWorkspaceRow,
  KlWorkspaceStatus,
} from './persistence'

export const KL_TYPES = {
  area: 'types',
  phase: 'PR-SR-02',
  status: 'search-persistence',
} as const
