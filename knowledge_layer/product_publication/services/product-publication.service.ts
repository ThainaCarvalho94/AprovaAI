/**
 * knowledge_layer/product_publication/services/product-publication.service
 *
 * PR-PUB-02: placeholder NOT_WIRED. Sem orquestração funcional.
 */

import type { ProductPublicationServicePort } from '../ports/product-publication.port'
import { notWired } from './errors'

export function createProductPublicationService(): ProductPublicationServicePort {
  return {
    async fulfill(_need) {
      return notWired('ProductPublicationService.fulfill')
    },
    async getPublication(_publicationId) {
      return notWired('ProductPublicationService.getPublication')
    },
  }
}
