/**
 * knowledge_layer/factories — composição de Knowledge Services.
 *
 * PR-KL-06: Foundation Services.
 * PR-SR-07: compõe Search Runtime atrás da porta pública.
 * PR-INT-09: compõe Intelligence Runtime atrás da porta pública.
 * PR-KA-07…08: compõe Acquisition Runtime atrás da porta pública.
 * PR-PUB-13: compõe Product Publication Runtime (incl. Channel Matrix) atrás da porta pública.
 * PR-USER-08: Product Flow (`product-flow-complete`) é composição externa — NÃO é composto aqui
 *   e NÃO sobe à porta pública (`createProductFlow` permanece fora deste factory).
 * Apenas compõe dependências. Sem regras de negócio.
 * Applications NÃO importam este diretório — usam `@/knowledge_layer`.
 */

import type { KnowledgeServices } from '../ports/knowledge.port'
import { createAcquisitionRuntime } from '../acquisition'
import { createIntelligenceRuntime } from '../intelligence'
import { createProductPublicationRuntime } from '../product_publication/factories/create-product-publication-runtime'
import { createSearchRuntime } from '../search'
import {
  createAcquisitionService,
  createCitationService,
  createContextService,
  createDerivedIntelligenceService,
  createDocumentService,
  createIngestionService,
  createIntelligenceService,
  createKnowledgeService,
  createProductPublicationService,
  createPublicationService,
  createRecommendationService,
  createRetrievalService,
  createSearchService,
  createVersionService,
} from '../services'

/**
 * Factory oficial: compõe a superfície pública Knowledge Services.
 * Search / Intelligence / Acquisition / Product Publication Runtimes
 * permanecem encapsulados — providers/repos/create*Runtime nunca sobem à porta.
 */
export function createKnowledgeServices(): KnowledgeServices {
  const documents = createDocumentService()
  const versions = createVersionService()
  const ingestion = createIngestionService()
  const publication = createPublicationService()
  const citations = createCitationService()

  const searchRuntime = createSearchRuntime()
  const search = createSearchService({ runtime: searchRuntime.search })
  const retrieval = createRetrievalService({ runtime: searchRuntime.retrieval })
  const context = createContextService({ runtime: searchRuntime.assembly })

  const intelligenceRuntime = createIntelligenceRuntime()
  const intelligence = createIntelligenceService({
    runtime: intelligenceRuntime.intelligence,
  })
  const recommendation = createRecommendationService({
    runtime: intelligenceRuntime.recommendation,
  })
  const derived = createDerivedIntelligenceService({
    runtime: intelligenceRuntime.derived,
  })

  const acquisitionRuntime = createAcquisitionRuntime()
  const acquisition = createAcquisitionService({
    runtime: {
      acquisition: acquisitionRuntime.acquisition,
      source: acquisitionRuntime.source,
      validation: acquisitionRuntime.validation,
      normalization: acquisitionRuntime.normalization,
      extraction: acquisitionRuntime.extraction,
      publicationPreparation: acquisitionRuntime.publicationPreparation,
    },
  })

  /**
   * Host mínimo para adapters Product → KS (evita recursão
   * createKnowledgeServices → createProductPublicationRuntime → createKnowledgeServices).
   * Adapters só usam acquisition / versions.
   */
  const ksHost = { acquisition, versions } as KnowledgeServices

  const productPublicationRuntime = createProductPublicationRuntime({
    knowledgeServices: ksHost,
  })
  const productPublication = createProductPublicationService({
    runtime: {
      library: productPublicationRuntime.library,
      import: productPublicationRuntime.import,
      monitoring: productPublicationRuntime.monitoring,
      publication: productPublicationRuntime.publication,
      history: productPublicationRuntime.history,
      monitoringSurface: productPublicationRuntime.monitoringSurface,
      connectors: productPublicationRuntime.connectors,
      channelMatrix: productPublicationRuntime.channelMatrix,
    },
  })

  return createKnowledgeService({
    documents,
    versions,
    ingestion,
    publication,
    citations,
    search,
    retrieval,
    context,
    intelligence,
    recommendation,
    derived,
    acquisition,
    productPublication,
  })
}

export const KL_FACTORIES = {
  area: 'factories',
  phase: 'PR-PUB-13',
  status: 'product-publication-runtime-complete',
  composesOnly: true as const,
  searchRuntimeComposed: true as const,
  intelligenceRuntimeComposed: true as const,
  acquisitionRuntimeComposed: true as const,
  productPublicationRuntimeComposed: true as const,
  connectorFrameworkComposed: true as const,
  channelMatrixComposed: true as const,
} as const
