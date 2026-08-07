/**
 * knowledge_layer/product_publication/ports/product-publication.port
 *
 * Contrato orquestrador do Product Publication Runtime (PR-PUB-02).
 * Sem upload, SQL, OCR, processing, Storage ou Publish canônico.
 */

import type { PublicationNeed, PublicationView } from './public-types'

export type ProductPublicationServicePort = {
  /**
   * Solicita orquestração de publicação de produto (intenção).
   * Skeleton: NOT_WIRED.
   */
  fulfill(need: PublicationNeed): Promise<PublicationView>

  /** Obtém view estrutural de publicação de produto. Skeleton: NOT_WIRED. */
  getPublication(publicationId: string): Promise<PublicationView>
}
