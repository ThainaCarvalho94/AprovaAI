/**
 * knowledge_layer/product_publication/ports/history-read.port
 *
 * Leitura estrutural do histórico de produto (PR-PUB-08).
 * Sem SQL, sem Storage, sem Aggregates canônicos.
 */

import type { HistoryRecord, PublicationVersionRecord } from './history-records'
import type { ProductPublicationScope } from './public-types'

export type HistoryReadPort = {
  getHistory(historyId: string): Promise<HistoryRecord | null>

  getHistoryByPublication(
    publicationRef: string,
  ): Promise<HistoryRecord | null>

  listHistories(
    scope: ProductPublicationScope,
  ): Promise<readonly HistoryRecord[]>

  listHistoriesByItem(itemRef: string): Promise<readonly HistoryRecord[]>

  getVersion(versionRef: string): Promise<PublicationVersionRecord | null>

  listVersionsByItem(
    itemRef: string,
  ): Promise<readonly PublicationVersionRecord[]>

  listVersionsByPublication(
    publicationRef: string,
  ): Promise<readonly PublicationVersionRecord[]>
}
