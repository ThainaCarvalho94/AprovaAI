/**
 * knowledge_layer/services/knowledge.service — KnowledgeService fachada.
 *
 * PR-KL-06: scaffold Foundation.
 * PR-SR-07: orquestra Search / Retrieval / Context via Search Runtime.
 * PR-INT-09: orquestra Intelligence / Recommendation / Derived via Intelligence Runtime.
 * PR-KA-07…08: orquestra Acquisition via Acquisition Runtime.
 * PR-PUB-09: orquestra Product Publication via Product Publication Runtime.
 * Ponto único de entrada. Sem regras de domínio.
 */

import type { AcquisitionServicePort } from '../ports/acquisition.port'
import type { CitationServicePort } from '../ports/citation.port'
import type { ContextServicePort } from '../ports/context.port'
import type { DerivedIntelligenceServicePort } from '../ports/derived.port'
import type { DocumentServicePort } from '../ports/document.port'
import type { IngestionServicePort } from '../ports/ingestion.port'
import type { IntelligenceServicePort } from '../ports/intelligence.port'
import type { KnowledgeServicePort } from '../ports/knowledge.port'
import type { ProductPublicationServicePort } from '../ports/product-publication.port'
import type { PublicationServicePort } from '../ports/publication.port'
import type { KlRuntimeStatus } from '../ports/public-types'
import type { RecommendationServicePort } from '../ports/recommendation.port'
import type { RetrievalServicePort } from '../ports/retrieval.port'
import type { SearchServicePort } from '../ports/search.port'
import type { VersionServicePort } from '../ports/version.port'
import { KNOWLEDGE_LAYER_RUNTIME_META } from './runtime-meta'

export type KnowledgeServiceDeps = {
  documents: DocumentServicePort
  versions: VersionServicePort
  ingestion: IngestionServicePort
  publication: PublicationServicePort
  citations: CitationServicePort
  search: SearchServicePort
  retrieval: RetrievalServicePort
  context: ContextServicePort
  intelligence: IntelligenceServicePort
  recommendation: RecommendationServicePort
  derived: DerivedIntelligenceServicePort
  acquisition: AcquisitionServicePort
  productPublication: ProductPublicationServicePort
}

export function createKnowledgeService(
  deps: KnowledgeServiceDeps,
): KnowledgeServicePort {
  return {
    getRuntimeStatus(): KlRuntimeStatus {
      return {
        module: 'knowledge_layer',
        publicSurface: '@/knowledge_layer',
        phase: KNOWLEDGE_LAYER_RUNTIME_META.phase,
        status: KNOWLEDGE_LAYER_RUNTIME_META.status,
        publicDoor: 'knowledge-services',
        searchRuntime: true,
        retrievalRuntime: true,
        intelligenceRuntime: true,
        recommendationRuntime: true,
        derivedRuntime: true,
        acquisitionRuntime: true,
        productPublicationRuntime: true,
        consumersWired: false,
        assetOnSurface: false,
      }
    },

    documents: deps.documents,
    versions: deps.versions,
    ingestion: deps.ingestion,
    publication: deps.publication,
    citations: deps.citations,
    search: deps.search,
    retrieval: deps.retrieval,
    context: deps.context,
    intelligence: deps.intelligence,
    recommendation: deps.recommendation,
    derived: deps.derived,
    acquisition: deps.acquisition,
    productPublication: deps.productPublication,
  }
}
