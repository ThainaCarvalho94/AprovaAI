/**
 * knowledge_layer/product_publication/ports/library-write.port
 *
 * Escrita estrutural da Biblioteca (PR-PUB-03).
 * Sem SQL, sem Storage, sem upload, sem publicação.
 * Histórico é append-only.
 */

import type {
  CollectionRecord,
  FolderRecord,
  LibraryHistoryRecord,
  LibraryItemRecord,
  LibraryRecord,
} from './library-records'
import type { LibraryHistoryEntry } from './public-types'

export type LibraryWritePort = {
  saveLibrary(library: LibraryRecord): Promise<void>

  saveCollection(collection: CollectionRecord): Promise<void>

  saveFolder(folder: FolderRecord): Promise<void>

  saveItem(item: LibraryItemRecord): Promise<void>

  saveHistory(history: LibraryHistoryRecord): Promise<void>

  /** Append-only: acrescenta entrada ao histórico da biblioteca. */
  appendHistory(
    libraryId: string,
    entry: LibraryHistoryEntry,
  ): Promise<LibraryHistoryRecord>
}
