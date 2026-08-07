/**
 * knowledge_layer/product_publication/ports/publication-read.port
 *
 * Leitura estrutural das publicações de produto (PR-PUB-08).
 * Sem SQL, sem Storage, sem Aggregates canônicos.
 */

import type {
  PublicationHistoryRecord,
  PublicationRecord,
} from './publication-records'
import type { ProductPublicationScope } from './public-types'

export type PublicationReadPort = {
  getPublication(
    publicationId: string,
  ): Promise<PublicationRecord | null>

  listPublications(
    scope: ProductPublicationScope,
  ): Promise<readonly PublicationRecord[]>

  getHistory(publicationId: string): Promise<PublicationHistoryRecord | null>
}
