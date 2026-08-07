/**
 * knowledge_layer/search/types — tipos do bounded context Search (interno).
 *
 * Contratos de identidade / efêmeros estruturais (PR-SR-01…PR-SR-09).
 * Sem vetores, sem rows físicas, sem Asset, sem SQL.
 * Applications NÃO importam este diretório (Boundary Freeze).
 */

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
} from '../ports/public-types'

export const KL_SEARCH_TYPES = {
  area: 'types',
  phase: 'PR-SR-09' as const,
  status: 'search-runtime-complete' as const,
  exposesVectors: false as const,
  exposesIndexRows: false as const,
  exposesAsset: false as const,
} as const
