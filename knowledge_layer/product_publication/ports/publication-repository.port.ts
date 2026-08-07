/**
 * knowledge_layer/product_publication/ports/publication-repository.port
 *
 * Port de repositório conceitual das publicações (PR-PUB-08).
 * Combina leitura + escrita estrutural. Implementação in-memory apenas.
 * Sem SQL, sem Storage, sem providers externos.
 */

import type { PublicationReadPort } from './publication-read.port'
import type { PublicationWritePort } from './publication-write.port'

export type { PublicationReadPort } from './publication-read.port'
export type { PublicationWritePort } from './publication-write.port'
export type {
  PublicationHistoryRecord,
  PublicationRecord,
} from './publication-records'

/** Repositório conceitual = Read + Write (in-memory). */
export type PublicationRepositoryPort = PublicationReadPort & PublicationWritePort
