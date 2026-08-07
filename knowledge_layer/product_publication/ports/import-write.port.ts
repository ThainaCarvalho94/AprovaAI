/**
 * knowledge_layer/product_publication/ports/import-write.port
 *
 * Escrita estrutural do Import Orchestration (PR-PUB-04).
 * Sem SQL, sem Storage, sem upload físico, sem publicação.
 * Histórico é append-only.
 */

import type { ImportHistoryRecord, ImportRecord } from './import-records'
import type { ImportHistoryEntry } from './public-types'

export type ImportWritePort = {
  saveImport(record: ImportRecord): Promise<void>

  saveHistory(history: ImportHistoryRecord): Promise<void>

  /** Append-only: acrescenta entrada ao histórico do import. */
  appendHistory(
    importId: string,
    entry: ImportHistoryEntry,
  ): Promise<ImportHistoryRecord>
}
