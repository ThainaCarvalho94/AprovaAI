/**
 * knowledge_layer/search/services — services do Search Runtime.
 *
 * PR-SR-01: contratos NOT_WIRED.
 * PR-SR-03: EmbeddingService lifecycle wired (placeholder provider).
 * PR-SR-04: IndexService lifecycle wired (contrato IndexProvider apenas).
 * PR-SR-05: RetrievalService lifecycle wired (Locate → Select → RetrievalSet).
 * PR-SR-06: ContextAssemblyService lifecycle wired (Organize → Assembled Context).
 * PR-SR-07: SearchService wired via Retrieval (Locate → Search Result).
 * PR-SR-09: Search Runtime completo — sem mudança de comportamento.
 * Applications NÃO importam este diretório (Boundary Freeze).
 */

export {
  KlSearchError,
  notWired,
  freezeRequired,
  embeddingNotFound,
  embeddingInvalidState,
  embeddingActiveRequired,
  chunkRequired,
  indexNotFound,
  indexInvalidState,
  projectionRequired,
  invalidRetrievalSet,
} from './errors'
export type { KlSearchErrorCode } from './errors'

export { createSearchService } from './search.service'
export type { SearchServiceDeps } from './search.service'
export { createRetrievalService } from './retrieval.service'
export type { RetrievalServiceDeps } from './retrieval.service'
export { createContextAssemblyService } from './context-assembly.service'
export type { ContextAssemblyServiceDeps } from './context-assembly.service'
export { createEmbeddingService } from './embedding.service'
export type { EmbeddingServiceDeps } from './embedding.service'
export { createIndexService } from './index.service'
export type { IndexServiceDeps } from './index.service'

export const KL_SEARCH_SERVICES = {
  area: 'services',
  phase: 'PR-SR-09' as const,
  status: 'search-runtime-complete' as const,
  wired: true as const,
  searchRuntime: true as const,
  retrievalRuntime: true as const,
  contextAssemblyRuntime: true as const,
  embeddingRuntime: true as const,
  indexRuntime: true as const,
  exposesAggregates: false as const,
  exposesRepositories: false as const,
  exposesAsset: false as const,
} as const
