/**
 * knowledge_layer/product_publication/ports/history-repository.port
 *
 * Port de repositório conceitual do histórico (PR-PUB-08).
 * Combina leitura + escrita estrutural. Implementação in-memory apenas.
 * Sem SQL, sem Storage, sem providers externos.
 */

import type { HistoryReadPort } from './history-read.port'
import type { HistoryWritePort } from './history-write.port'

export type { HistoryReadPort } from './history-read.port'
export type { HistoryWritePort } from './history-write.port'
export type {
  HistoryRecord,
  PublicationVersionRecord,
} from './history-records'

/** Repositório conceitual = Read + Write (in-memory). */
export type HistoryRepositoryPort = HistoryReadPort & HistoryWritePort
