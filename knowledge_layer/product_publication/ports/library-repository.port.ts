/**
 * knowledge_layer/product_publication/ports/library-repository.port
 *
 * Port de repositório conceitual da Biblioteca (PR-PUB-03).
 * Combina leitura + escrita estrutural. Implementação in-memory apenas.
 * Sem SQL, sem Storage, sem providers externos.
 */

import type { LibraryReadPort } from './library-read.port'
import type { LibraryWritePort } from './library-write.port'

export type { LibraryReadPort } from './library-read.port'
export type { LibraryWritePort } from './library-write.port'
export type {
  CollectionRecord,
  FolderRecord,
  LibraryHistoryRecord,
  LibraryItemRecord,
  LibraryRecord,
} from './library-records'

/** Repositório conceitual = Read + Write (in-memory). */
export type LibraryRepositoryPort = LibraryReadPort & LibraryWritePort
