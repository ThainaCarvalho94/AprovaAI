/**
 * knowledge_layer/services — Knowledge Services
 * (PR-KL-06 · PR-SR-07/08 · PR-INT-09 · PR-KA-07…08 · PR-PUB-09…11).
 *
 * Porta pública mínima. Applications NÃO importam este diretório —
 * usam exclusivamente `@/knowledge_layer`.
 * Distinct de `@/services/knowledge.service` (Contest taxonomy).
 */

export { KlServiceError, notWired } from './errors'
export type { KlServiceErrorCode } from './errors'

export { createDocumentService } from './document.service'
export { createVersionService } from './version.service'
export { createIngestionService } from './ingestion.service'
export { createPublicationService } from './publication.service'
export { createCitationService } from './citation.service'
export { createSearchService } from './search.service'
export type { SearchServiceDeps } from './search.service'
export { createRetrievalService } from './retrieval.service'
export type { RetrievalServiceDeps } from './retrieval.service'
export { createContextService } from './context.service'
export type { ContextServiceDeps } from './context.service'
export { createIntelligenceService } from './intelligence.service'
export type { IntelligenceServiceDeps } from './intelligence.service'
export { createRecommendationService } from './recommendation.service'
export type { RecommendationServiceDeps } from './recommendation.service'
export { createDerivedIntelligenceService } from './derived.service'
export type { DerivedIntelligenceServiceDeps } from './derived.service'
export { createAcquisitionService } from './acquisition.service'
export type { AcquisitionServiceDeps } from './acquisition.service'
export { createProductPublicationService } from './product-publication.service'
export type { ProductPublicationServiceDeps } from './product-publication.service'
export { createKnowledgeService } from './knowledge.service'
export type { KnowledgeServiceDeps } from './knowledge.service'

export { KNOWLEDGE_LAYER_RUNTIME_META } from './runtime-meta'

export const KL_SERVICES = {
  area: 'services',
  phase: 'PR-PUB-13',
  status: 'product-publication-runtime-complete',
  publicDoor: true as const,
  searchRuntime: true as const,
  retrievalRuntime: true as const,
  contextRuntime: true as const,
  intelligenceRuntime: true as const,
  recommendationRuntime: true as const,
  derivedRuntime: true as const,
  acquisitionRuntime: true as const,
  productPublicationRuntime: true as const,
  connectorFramework: true as const,
  exposesAggregates: false as const,
  exposesRepositories: false as const,
  exposesAsset: false as const,
  exposesEmbedding: false as const,
  exposesSearchIndex: false as const,
  exposesUpload: false as const,
  exposesOcr: false as const,
  exposesStorage: false as const,
  exposesProcessing: false as const,
  exposesUi: false as const,
} as const
