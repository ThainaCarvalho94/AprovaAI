/**
 * knowledge_layer/product_publication/internal/in-memory-library-store
 *
 * Store em memória da Biblioteca (PR-PUB-03).
 * Sem SQL, sem Storage físico, sem providers externos, sem upload.
 */

import type {
  CollectionRecord,
  FolderRecord,
  LibraryHistoryRecord,
  LibraryItemRecord,
  LibraryRecord,
  LibraryRepositoryPort,
} from '../ports/library-repository.port'
import type {
  LibraryHistoryEntry,
  ProductPublicationScope,
} from '../ports/public-types'

function cloneLibrary(row: LibraryRecord): LibraryRecord {
  return { ...row }
}

function cloneCollection(row: CollectionRecord): CollectionRecord {
  return { ...row }
}

function cloneFolder(row: FolderRecord): FolderRecord {
  return { ...row }
}

function cloneItem(row: LibraryItemRecord): LibraryItemRecord {
  return { ...row }
}

function cloneHistory(row: LibraryHistoryRecord): LibraryHistoryRecord {
  return {
    ...row,
    entries: row.entries.map((e) => ({ ...e })),
  }
}

export function createInMemoryLibraryStore(): LibraryRepositoryPort {
  const libraries = new Map<string, LibraryRecord>()
  const collections = new Map<string, CollectionRecord>()
  const folders = new Map<string, FolderRecord>()
  const items = new Map<string, LibraryItemRecord>()
  const histories = new Map<string, LibraryHistoryRecord>()

  return {
    async getLibrary(libraryId: string): Promise<LibraryRecord | null> {
      const row = libraries.get(libraryId)
      return row ? cloneLibrary(row) : null
    },

    async findLibraryByScope(
      scope: ProductPublicationScope,
    ): Promise<LibraryRecord | null> {
      for (const row of libraries.values()) {
        if (
          row.workspace_id === scope.workspace_id &&
          row.user_id === scope.user_id &&
          row.scope === scope.scope
        ) {
          return cloneLibrary(row)
        }
      }
      return null
    },

    async getCollection(
      collectionId: string,
    ): Promise<CollectionRecord | null> {
      const row = collections.get(collectionId)
      return row ? cloneCollection(row) : null
    },

    async listCollections(
      libraryId: string,
    ): Promise<readonly CollectionRecord[]> {
      return [...collections.values()]
        .filter((c) => c.library_id === libraryId)
        .map(cloneCollection)
    },

    async getFolder(folderId: string): Promise<FolderRecord | null> {
      const row = folders.get(folderId)
      return row ? cloneFolder(row) : null
    },

    async listFolders(libraryId: string): Promise<readonly FolderRecord[]> {
      return [...folders.values()]
        .filter((f) => f.library_id === libraryId)
        .map(cloneFolder)
    },

    async getItem(itemId: string): Promise<LibraryItemRecord | null> {
      const row = items.get(itemId)
      return row ? cloneItem(row) : null
    },

    async listItems(libraryId: string): Promise<readonly LibraryItemRecord[]> {
      return [...items.values()]
        .filter((i) => i.library_id === libraryId)
        .map(cloneItem)
    },

    async getHistory(libraryId: string): Promise<LibraryHistoryRecord | null> {
      const row = histories.get(libraryId)
      return row ? cloneHistory(row) : null
    },

    async saveLibrary(library: LibraryRecord): Promise<void> {
      libraries.set(library.library_id, cloneLibrary(library))
    },

    async saveCollection(collection: CollectionRecord): Promise<void> {
      collections.set(collection.collection_id, cloneCollection(collection))
    },

    async saveFolder(folder: FolderRecord): Promise<void> {
      folders.set(folder.folder_id, cloneFolder(folder))
    },

    async saveItem(item: LibraryItemRecord): Promise<void> {
      items.set(item.item_id, cloneItem(item))
    },

    async saveHistory(history: LibraryHistoryRecord): Promise<void> {
      histories.set(history.library_id, cloneHistory(history))
    },

    async appendHistory(
      libraryId: string,
      entry: LibraryHistoryEntry,
    ): Promise<LibraryHistoryRecord> {
      const row = histories.get(libraryId)
      if (!row) {
        throw new Error(`LibraryHistory not found: ${libraryId}`)
      }
      const next: LibraryHistoryRecord = {
        ...row,
        entries: [...row.entries, { ...entry }],
      }
      histories.set(libraryId, next)
      return cloneHistory(next)
    },
  }
}
