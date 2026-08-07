/**
 * knowledge_layer/ports/knowledge.port — fachada pública KnowledgeService.
 *
 * Único ponto de entrada do módulo para consumidores.
 * Orquestra Services — nunca implementa regras de domínio.
 *
 * PR-SR-07: estende scaffold com search / retrieval / context.
 * PR-INT-09: estende com intelligence / recommendation / derived.
 * PR-KA-07…08: estende com acquisition.
 * PR-PUB-09…10: estende com productPublication (Library/Import/Monitoring/Publication/History/Surface/Connectors).
 */

import type { AcquisitionServicePort } from './acquisition.port'
import type { CitationServicePort } from './citation.port'
import type { ContextServicePort } from './context.port'
import type { DerivedIntelligenceServicePort } from './derived.port'
import type { DocumentServicePort } from './document.port'
import type { IngestionServicePort } from './ingestion.port'
import type { IntelligenceServicePort } from './intelligence.port'
import type { ProductPublicationServicePort } from './product-publication.port'
import type { PublicationServicePort } from './publication.port'
import type { KlRuntimeStatus } from './public-types'
import type { RecommendationServicePort } from './recommendation.port'
import type { RetrievalServicePort } from './retrieval.port'
import type { SearchServicePort } from './search.port'
import type { VersionServicePort } from './version.port'

export type KnowledgeServicePort = {
  /** Identidade / readiness estrutural da superfície pública. */
  getRuntimeStatus(): KlRuntimeStatus

  /** Sub-portas Foundation (PR-KL-06). */
  readonly documents: DocumentServicePort
  readonly versions: VersionServicePort
  readonly ingestion: IngestionServicePort
  readonly publication: PublicationServicePort
  readonly citations: CitationServicePort

  /** Sub-portas Search Runtime (PR-SR-07) — thin; implementação em search/. */
  readonly search: SearchServicePort
  readonly retrieval: RetrievalServicePort
  readonly context: ContextServicePort

  /** Sub-portas Intelligence Runtime (PR-INT-09) — thin; implementação em intelligence/. */
  readonly intelligence: IntelligenceServicePort
  readonly recommendation: RecommendationServicePort
  readonly derived: DerivedIntelligenceServicePort

  /** Sub-porta Acquisition Runtime (PR-KA-07…08) — thin; implementação em acquisition/. */
  readonly acquisition: AcquisitionServicePort

  /**
   * Sub-porta Product Publication Runtime (PR-PUB-09…11) — thin; implementação em product_publication/.
   * Superfície aninhada: library / import / monitoring / publication / history /
   * monitoringSurface / connectors / channelMatrix.
   */
  readonly productPublication: ProductPublicationServicePort
}

/** Bundle composto pela factory — superfície completa. */
export type KnowledgeServices = KnowledgeServicePort
