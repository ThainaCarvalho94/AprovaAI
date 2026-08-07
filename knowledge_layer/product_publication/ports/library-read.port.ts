/**
 * knowledge_layer/product_publication/ports/library-read.port
 *
 * Leitura estrutural da Biblioteca (PR-PUB-03).
 * Sem SQL, sem Storage, sem Aggregates canônicos.
 */

import type {
  CollectionRecord,
  FolderRecord,
  LibraryHistoryRecord,
  LibraryItemRecord,
  LibraryRecord,
} from './library-records'
import type { ProductPublicationScope } from './public-types'

export type LibraryReadPort = {
  getLibrary(libraryId: string): Promise<LibraryRecord | null>

  findLibraryByScope(
    scope: ProductPublicationScope,
  ): Promise<LibraryRecord | null>

  getCollection(collectionId: string): Promise<CollectionRecord | null>

  listCollections(libraryId: string): Promise<readonly CollectionRecord[]>

  getFolder(folderId: string): Promise<FolderRecord | null>

  listFolders(libraryId: string): Promise<readonly FolderRecord[]>

  getItem(itemId: string): Promise<LibraryItemRecord | null>

  listItems(libraryId: string): Promise<readonly LibraryItemRecord[]>

  getHistory(libraryId: string): Promise<LibraryHistoryRecord | null>
}
