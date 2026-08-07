/**
 * knowledge_layer/product_publication/ports/import-read.port
 *
 * Leitura estrutural do Import Orchestration (PR-PUB-04).
 * Sem SQL, sem Storage, sem Aggregates canônicos.
 */

import type { ImportHistoryRecord, ImportRecord } from './import-records'
import type { ProductPublicationScope } from './public-types'

export type ImportReadPort = {
  getImport(importId: string): Promise<ImportRecord | null>

  listImports(scope: ProductPublicationScope): Promise<readonly ImportRecord[]>

  getHistory(importId: string): Promise<ImportHistoryRecord | null>
}
