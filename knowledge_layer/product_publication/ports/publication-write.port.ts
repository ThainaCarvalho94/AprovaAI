/**
 * knowledge_layer/product_publication/ports/publication-write.port
 *
 * Escrita estrutural das publicações de produto (PR-PUB-08).
 * Sem SQL, sem Storage, sem mutação de Acquisition / Foundation.
 * Histórico é append-only.
 */

import type {
  PublicationHistoryRecord,
  PublicationRecord,
} from './publication-records'
import type { PublicationHistoryEntry } from './public-types'

export type PublicationWritePort = {
  savePublication(record: PublicationRecord): Promise<void>

  saveHistory(history: PublicationHistoryRecord): Promise<void>

  /** Append-only: acrescenta entrada ao histórico da publicação. */
  appendHistory(
    publicationId: string,
    entry: PublicationHistoryEntry,
  ): Promise<PublicationHistoryRecord>
}
