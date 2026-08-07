/**
 * knowledge_layer/product_publication/ports/history-write.port
 *
 * Escrita estrutural do histórico de produto (PR-PUB-08).
 * Sem SQL, sem Storage, sem mutação de Foundation / Acquisition / Source.
 * Histórico e versões de superfície são append-only — nunca modifica anteriores.
 */

import type { HistoryRecord, PublicationVersionRecord } from './history-records'
import type { PublicationHistoryEntry } from './public-types'

export type HistoryWritePort = {
  saveHistory(history: HistoryRecord): Promise<void>

  /** Append-only: acrescenta entrada ao histórico. Nunca reescreve entradas. */
  appendHistory(
    historyId: string,
    entry: PublicationHistoryEntry,
  ): Promise<HistoryRecord>

  /** Append-only: grava marcador de versão de superfície (nunca Version canônica). */
  saveVersion(version: PublicationVersionRecord): Promise<void>
}
