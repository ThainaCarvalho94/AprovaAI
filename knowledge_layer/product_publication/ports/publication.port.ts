/**
 * knowledge_layer/product_publication/ports/publication.port
 *
 * Contrato Publication de produto (PR-PUB-08). Acquire ≠ Publish (PUB-04).
 * Executa somente a decisão de publicação lógica — nunca Acquisition /
 * Validation / Extraction / Processing / Search / Intelligence / upload.
 */

import type {
  ProductPublicationScope,
  PublicationNeed,
  PublicationResult,
  PublicationSummary,
  PublishedItemView,
} from './public-types'

export type PublicationServicePort = {
  /**
   * Publica logicamente quando Acquisition indica ready_for_publication.
   * Sucesso → published. Falha terminal → failed.
   */
  publish(need: PublicationNeed): Promise<PublicationResult>

  /** Resolve publicação existente (sem reconsultar Acquisition). */
  resolvePublication(publicationId: string): Promise<PublicationResult>

  /** Lista publicações do escopo. */
  listPublications(
    scope: ProductPublicationScope,
  ): Promise<readonly PublicationSummary[]>

  /** Obtém resultado de publicação por id. */
  getPublication(publicationId: string): Promise<PublicationResult>

  /** Constrói view de item publicado. */
  buildPublicationView(publicationId: string): Promise<PublishedItemView>
}
