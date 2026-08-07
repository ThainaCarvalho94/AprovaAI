/**
 * knowledge_layer/search/internal — adapters / ports de infraestrutura.
 *
 * PR-SR-03…06: Embedding / Index / Canonical / Retrieval / Assembly adapters.
 * PR-SR-09: Search Runtime completo — sem novos adapters.
 * Applications NÃO importam este diretório (Boundary Freeze).
 */

export type {
  EmbeddingGenerationInput,
  EmbeddingGenerationResult,
  EmbeddingProvider,
} from './embedding-provider'
export { createPlaceholderEmbeddingProvider } from './embedding-provider'

export type {
  EmbeddingLifecycleStatus,
  EmbeddingRecord,
  EmbeddingRepositoryPort,
  InsertPendingEmbeddingInput,
} from './embedding-repository.port'
export { createInMemoryEmbeddingRepository } from './embedding-repository.port'

export type {
  IndexBuildInput,
  IndexBuildResult,
  IndexProvider,
} from './index-provider'

export type {
  InsertPendingSearchIndexInput,
  SearchIndexLifecycleStatus,
  SearchIndexRecord,
  SearchIndexRepositoryPort,
  SearchIndexViewType,
} from './search-index-repository.port'
export { createInMemorySearchIndexRepository } from './search-index-repository.port'

export type {
  FreezeSignal,
  ProcessingSignalPort,
} from './processing-signal.port'
export { createFreezeSignalStore } from './processing-signal.port'

export type {
  CanonicalReadPort,
  CanonicalResolveInput,
  CanonicalTrail,
} from './canonical-read.port'
export { createIdentityCanonicalResolver } from './canonical-read.port'

export type {
  LocatedCandidate,
  RetrievalStrategyProvider,
} from './retrieval-strategy-provider'
export { createStructuralRetrievalStrategy } from './retrieval-strategy-provider'

export type { AssemblyOrganizationProvider } from './assembly-organization-provider'
export { createStructuralAssemblyOrganization } from './assembly-organization-provider'

export const KL_SEARCH_INTERNAL = {
  area: 'internal',
  phase: 'PR-SR-09' as const,
  status: 'search-runtime-complete' as const,
  wired: true as const,
  embeddingProvider: true as const,
  embeddingRepository: true as const,
  freezeSignal: true as const,
  indexLifecycle: true as const,
  /** Contrato IndexProvider existe; sem engine real. */
  indexProviderContract: true as const,
  realIndexProvider: false as const,
  realVectorProvider: false as const,
  canonicalRead: true as const,
  retrievalStrategy: true as const,
  assemblyOrganization: true as const,
  /** Sem algoritmo semântico / IA. */
  semanticRetrieval: false as const,
} as const
