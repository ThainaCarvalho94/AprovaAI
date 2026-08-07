/**
 * knowledge_layer/search/factories — composição do Search Runtime.
 *
 * PR-SR-01: composição estrutural.
 * PR-SR-03: injeta deps do Embedding Pipeline (provider placeholder + repo + Freeze).
 * PR-SR-04: injeta deps do Search Index Pipeline (repo + embeddings read-only).
 * PR-SR-05: injeta deps do Retrieval Engine (indexes + embeddings + canonical read).
 * PR-SR-06: injeta deps do Context Assembly (canonical read + organization provider).
 * PR-SR-07: SearchService wired via Retrieval (Locate → Search Result).
 * Apenas compõe dependências. Sem regras de negócio. Sem SQL.
 * Applications NÃO importam este diretório — usam `@/knowledge_layer`.
 */

import {
  createFreezeSignalStore,
  createIdentityCanonicalResolver,
  createInMemoryEmbeddingRepository,
  createInMemorySearchIndexRepository,
  createPlaceholderEmbeddingProvider,
  createStructuralAssemblyOrganization,
  createStructuralRetrievalStrategy,
} from '../internal'
import type {
  AssemblyOrganizationProvider,
  CanonicalReadPort,
  EmbeddingProvider,
  EmbeddingRepositoryPort,
  IndexProvider,
  ProcessingSignalPort,
  RetrievalStrategyProvider,
  SearchIndexRepositoryPort,
} from '../internal'
import type { SearchRuntimeServices } from '../ports'
import {
  createContextAssemblyService,
  createEmbeddingService,
  createIndexService,
  createRetrievalService,
  createSearchService,
} from '../services'

/** Dependências opcionais — defaults in-memory / placeholder (sem I/O externo). */
export type SearchRuntimeDeps = {
  embeddingRepository?: EmbeddingRepositoryPort
  embeddingProvider?: EmbeddingProvider
  searchIndexRepository?: SearchIndexRepositoryPort
  /** Contrato apenas — sem implementação real nesta PR. */
  indexProvider?: IndexProvider
  freezeSignals?: ProcessingSignalPort
  /** kl_core read-only — resolução canônica. */
  canonicalRead?: CanonicalReadPort
  /** Estratégia estrutural de Retrieval — sem semântica / IA. */
  retrievalStrategy?: RetrievalStrategyProvider
  /** Estratégia estrutural de Assembly — sem semântica / IA. */
  assemblyOrganization?: AssemblyOrganizationProvider
}

/**
 * Factory estrutural: compõe o bundle interno do Search Runtime.
 * Embedding + Index + Retrieval + Context Assembly + Search wired (PR-SR-03…07).
 */
export function createSearchRuntime(
  deps: SearchRuntimeDeps = {},
): SearchRuntimeServices {
  const freezeSignals = deps.freezeSignals ?? createFreezeSignalStore()
  const embeddingRepository =
    deps.embeddingRepository ?? createInMemoryEmbeddingRepository()
  const embeddingProvider =
    deps.embeddingProvider ?? createPlaceholderEmbeddingProvider()
  const searchIndexRepository =
    deps.searchIndexRepository ?? createInMemorySearchIndexRepository()
  const canonicalRead =
    deps.canonicalRead ?? createIdentityCanonicalResolver()
  const retrievalStrategy =
    deps.retrievalStrategy ?? createStructuralRetrievalStrategy()
  const assemblyOrganization =
    deps.assemblyOrganization ?? createStructuralAssemblyOrganization()

  const retrieval = createRetrievalService({
    searchIndexes: searchIndexRepository,
    embeddings: embeddingRepository,
    canonical: canonicalRead,
    strategy: retrievalStrategy,
  })

  return {
    search: createSearchService({ retrieval }),
    retrieval,
    assembly: createContextAssemblyService({
      canonical: canonicalRead,
      organization: assemblyOrganization,
    }),
    embedding: createEmbeddingService({
      repository: embeddingRepository,
      provider: embeddingProvider,
      freezeSignals,
    }),
    index: createIndexService({
      repository: searchIndexRepository,
      embeddings: embeddingRepository,
      provider: deps.indexProvider,
    }),
  }
}
