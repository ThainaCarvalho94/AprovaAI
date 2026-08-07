/**
 * Identidade de fase do Search Runtime (PR-SR-09).
 * Embedding + Search Index + Retrieval + Context Assembly + Search wired —
 * expostos publicamente apenas via Knowledge Services.
 *
 * Status oficial: `search-runtime-complete`.
 * Não altera Foundation Runtime (`foundation-runtime-complete`).
 */
export const SEARCH_RUNTIME_META = {
  module: 'knowledge_layer/search' as const,
  boundedContext: 'search' as const,
  phase: 'PR-SR-09' as const,
  status: 'search-runtime-complete' as const,
  publicDoor: 'knowledge-services' as const,
  schemaOwner: 'kl_search' as const,
  wired: true as const,
  /** DDL/catálogo físicos presentes (PR-SR-02). */
  persistence: true as const,
  /** Lifecycle Embedding (schedule/generate/activate/obsolete/rebuild). */
  embeddings: true as const,
  /** Lifecycle Search Index (schedule/build/activate/obsolete/rebuild). */
  indexing: true as const,
  /** Retrieval Engine (locate → select → RetrievalSet). */
  retrieval: true as const,
  /** Context Assembly (normalize → group → order → Assembled Context). */
  contextAssembly: true as const,
  /** Search locate wired via Retrieval (PR-SR-07). */
  searchLocate: true as const,
  consumersWired: false as const,
  /** Provider real / vetores externos — fora de escopo. */
  realEmbeddingProvider: false as const,
  /** Indexador real / FTS / engine — fora de escopo. */
  realIndexProvider: false as const,
  /** Estratégia semântica / ranking por IA — fora de escopo. */
  semanticRetrieval: false as const,
} as const

export type SearchRuntimeMeta = typeof SEARCH_RUNTIME_META
