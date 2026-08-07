/**
 * knowledge_layer/search — Bounded Context Search Runtime (PR-SR-09).
 *
 * Boundary (PR-SR-01) + persistência `kl_search` (PR-SR-02) +
 * Embedding Pipeline (PR-SR-03) + Search Index Pipeline (PR-SR-04) +
 * Retrieval Engine (PR-SR-05) + Context Assembly (PR-SR-06) +
 * wiring público via Knowledge Services (PR-SR-07) +
 * consolidação arquitetural / AT-SR (PR-SR-08) +
 * finalização oficial `search-runtime-complete` (PR-SR-09).
 *
 * Applications NÃO importam este diretório (Boundary Freeze / AT-09).
 * Comunicação exclusivamente via Knowledge Services (`@/knowledge_layer`).
 *
 * Isolamento (G-SR-01 / O-SR-03):
 * - Este módulo NÃO importa core/, processing/, repositories/, learning_engine.
 * - Foundation Runtime permanece congelada (AV-KL-01).
 * - Persistência física vive em migrations + repositories (não neste módulo).
 * - Docs KL-05.* neste diretório permanecem contratos canônicos.
 */

import { SEARCH_RUNTIME_META } from './runtime-meta'

/** Identidade do Search Runtime — superfície interna do bounded context. */
export const SEARCH_RUNTIME = {
  ...SEARCH_RUNTIME_META,
  foundation: 'foundation-runtime-complete' as const,
  sprint: 2 as const,
  pr: 'PR-SR-09' as const,
} as const

export type SearchRuntime = typeof SEARCH_RUNTIME

export { SEARCH_RUNTIME_META } from './runtime-meta'
export type { SearchRuntimeMeta } from './runtime-meta'

export { createSearchRuntime } from './factories'
export type { SearchRuntimeDeps } from './factories/create-search-runtime'
export { KL_SEARCH_FACTORIES } from './factories'

export {
  createContextAssemblyService,
  createEmbeddingService,
  createIndexService,
  createRetrievalService,
  createSearchService,
  KlSearchError,
  KL_SEARCH_SERVICES,
  notWired,
} from './services'
export type {
  ContextAssemblyServiceDeps,
  EmbeddingServiceDeps,
  IndexServiceDeps,
  KlSearchErrorCode,
  RetrievalServiceDeps,
  SearchServiceDeps,
} from './services'

export type {
  ContextAssemblyServicePort,
  EmbeddingServicePort,
  IndexServicePort,
  KlAssembledCitation,
  KlAssembledChunkRef,
  KlAssembledContextView,
  KlAssembledDocumentGroup,
  KlAssembledVersionRef,
  KlAssemblyNeed,
  KlCanonicalHitRef,
  KlDiscoveryNeed,
  KlEmbeddingRef,
  KlEmbeddingStatus,
  KlIndexViewType,
  KlLocatedCandidateView,
  KlNormalizedAssemblyHit,
  KlRetrievalIntent,
  KlRetrievalOrigin,
  KlRetrievalSelectedHit,
  KlRetrievalSetView,
  KlScheduleEmbeddingInput,
  KlScheduleIndexInput,
  KlSearchIndexRef,
  KlSearchIndexStatus,
  KlSearchResultView,
  KlSearchScope,
  RetrievalServicePort,
  SearchRuntimeServices,
  SearchServicePort,
} from './ports'

export { KL_SEARCH_CONTRACTS } from './ports'

export { KL_SEARCH_TYPES } from './types'
export {
  KL_SEARCH_INTERNAL,
  createFreezeSignalStore,
  createIdentityCanonicalResolver,
  createInMemoryEmbeddingRepository,
  createInMemorySearchIndexRepository,
  createPlaceholderEmbeddingProvider,
  createStructuralAssemblyOrganization,
  createStructuralRetrievalStrategy,
} from './internal'
export type {
  AssemblyOrganizationProvider,
  CanonicalReadPort,
  EmbeddingProvider,
  EmbeddingRepositoryPort,
  FreezeSignal,
  IndexProvider,
  LocatedCandidate,
  ProcessingSignalPort,
  RetrievalStrategyProvider,
  SearchIndexRepositoryPort,
} from './internal'
