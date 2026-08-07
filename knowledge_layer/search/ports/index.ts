/**
 * knowledge_layer/search/ports — contratos internos do Search Runtime.
 *
 * PR-SR-01: skeleton desacoplado.
 * PR-SR-03: EmbeddingServicePort com lifecycle (sem vetores / sem Search).
 * PR-SR-04: IndexServicePort com lifecycle (sem payload / sem Search).
 * PR-SR-05: RetrievalServicePort (Locate → Select → RetrievalSet).
 * PR-SR-06: ContextAssemblyServicePort (Organize → Assembled Context).
 * Applications NÃO importam este diretório (Boundary Freeze).
 * Extensão pública `@/knowledge_layer` = PR-SR-07 (thin ports).
 * PR-SR-09: Search Runtime completo — sem novos ports.
 */

import type { ContextAssemblyServicePort } from './assembly.port'
import type { EmbeddingServicePort } from './embedding.port'
import type { IndexServicePort } from './index.port'
import type { RetrievalServicePort } from './retrieval.port'
import type { SearchServicePort } from './search.port'

export type { SearchServicePort } from './search.port'
export type {
  KlLocatedCandidateView,
  RetrievalServicePort,
} from './retrieval.port'
export type { ContextAssemblyServicePort } from './assembly.port'
export type { EmbeddingServicePort } from './embedding.port'
export type { IndexServicePort } from './index.port'

export type {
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
} from './public-types'

export { KL_SEARCH_CONTRACTS } from './public-types'

/** Bundle composto pela factory do Search Runtime. */
export type SearchRuntimeServices = {
  readonly search: SearchServicePort
  readonly retrieval: RetrievalServicePort
  readonly assembly: ContextAssemblyServicePort
  readonly embedding: EmbeddingServicePort
  readonly index: IndexServicePort
}
