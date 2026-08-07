/**
 * knowledge_layer/product_publication/ports/import-repository.port
 *
 * Port de repositório conceitual do Import (PR-PUB-04).
 * Combina leitura + escrita estrutural. Implementação in-memory apenas.
 * Sem SQL, sem Storage, sem providers externos.
 */

import type { ImportReadPort } from './import-read.port'
import type { ImportWritePort } from './import-write.port'

export type { ImportReadPort } from './import-read.port'
export type { ImportWritePort } from './import-write.port'
export type {
  ImportHistoryRecord,
  ImportRecord,
} from './import-records'

/** Repositório conceitual = Read + Write (in-memory). */
export type ImportRepositoryPort = ImportReadPort & ImportWritePort
