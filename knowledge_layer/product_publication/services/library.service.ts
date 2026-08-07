/**
 * knowledge_layer/product_publication/services/library.service
 *
 * PR-PUB-03/04: Library Conceptual Runtime — organização apenas.
 * Sem upload, Storage, OCR, processamento ou publicação.
 */

import type {
  CollectionRecord,
  FolderRecord,
  LibraryItemRecord,
  LibraryRecord,
  LibraryRepositoryPort,
} from '../ports/library-repository.port'
import type {
  CreateCollectionInput,
  CreateFolderInput,
  LibraryServicePort,
  MoveItemDestination,
  StructuralItemInput,
} from '../ports/library.port'
import type {
  CollectionView,
  FolderView,
  LibraryHistory,
  LibraryHistoryEntry,
  LibraryItemView,
  LibraryNeed,
  LibrarySummary,
  LibraryView,
  ProductPublicationScope,
} from '../ports/public-types'
import {
  KlProductPublicationError,
} from './errors'
import {
  canArchiveLibraryItem,
  canMoveLibraryItem,
  canRestoreLibraryItem,
} from './library-lifecycle'

export type LibraryServiceDeps = {
  library: LibraryRepositoryPort
  createId?: () => string
  now?: () => string
}

function defaultId(): string {
  return (
    globalThis.crypto?.randomUUID?.() ??
    `lib-${Date.now()}-${Math.random().toString(16).slice(2)}`
  )
}

function defaultNow(): string {
  return new Date().toISOString()
}

function invalidInput(op: string, detail: string): never {
  throw new KlProductPublicationError(
    'INVALID_INPUT',
    `LibraryService.${op}: ${detail}`,
  )
}

function notFound(entity: string, id: string): never {
  throw new KlProductPublicationError(
    'NOT_FOUND',
    `LibraryService: ${entity} não encontrado: ${id}`,
  )
}

function invalidState(
  entity: string,
  id: string,
  action: string,
  state: string,
): never {
  throw new KlProductPublicationError(
    'INVALID_STATE',
    `LibraryService: ${entity} ${id} não permite ${action} no estado ${state}`,
  )
}

function toLibraryView(
  library: LibraryRecord,
  itemCount: number,
  collectionCount: number,
  folderCount: number,
): LibraryView {
  return {
    library_id: library.library_id,
    workspace_id: library.workspace_id,
    label: library.label,
    item_count: itemCount,
    collection_count: collectionCount,
    folder_count: folderCount,
    empty: itemCount === 0 && collectionCount === 0 && folderCount === 0,
    metadata: {
      wired: true,
      phase: 'PR-PUB-08',
      status: 'monitoring-surface-runtime',
      exposes_asset: false,
      organizes_only: true,
      upload: false,
      publication: false,
      processing: false,
    },
  }
}

function toCollectionView(
  collection: CollectionRecord,
  itemCount: number,
): CollectionView {
  return {
    collection_id: collection.collection_id,
    library_id: collection.library_id,
    label: collection.label,
    folder_id: collection.folder_id,
    item_count: itemCount,
    empty: itemCount === 0,
    metadata: {
      wired: true,
      phase: 'PR-PUB-08',
      status: 'monitoring-surface-runtime',
      canonical_collection: false,
    },
  }
}

function toFolderView(folder: FolderRecord, itemCount: number): FolderView {
  return {
    folder_id: folder.folder_id,
    library_id: folder.library_id,
    label: folder.label,
    parent_folder_id: folder.parent_folder_id,
    item_count: itemCount,
    empty: itemCount === 0,
    metadata: {
      wired: true,
      phase: 'PR-PUB-08',
      status: 'monitoring-surface-runtime',
      filesystem: false,
    },
  }
}

function toItemView(item: LibraryItemRecord): LibraryItemView {
  return {
    item_id: item.item_id,
    library_id: item.library_id,
    label: item.label,
    state: item.state,
    folder_id: item.folder_id,
    collection_id: item.collection_id,
    publication_ref: item.publication_ref,
    asset_ref: item.asset_ref,
    history_ref: item.history_ref,
    empty: false,
    metadata: {
      wired: true,
      phase: 'PR-PUB-08',
      status: 'monitoring-surface-runtime',
      exposes_asset: false,
      upload: false,
      publication: false,
      processing: false,
    },
  }
}

function toSummary(
  library: LibraryRecord,
  items: readonly LibraryItemRecord[],
  collectionCount: number,
  folderCount: number,
): LibrarySummary {
  const active = items.filter((i) => i.state !== 'archived').length
  const archived = items.filter((i) => i.state === 'archived').length
  return {
    library_id: library.library_id,
    workspace_id: library.workspace_id,
    label: library.label,
    item_count: items.length,
    active_item_count: active,
    archived_item_count: archived,
    collection_count: collectionCount,
    folder_count: folderCount,
    empty: items.length === 0 && collectionCount === 0 && folderCount === 0,
    metadata: {
      wired: true,
      phase: 'PR-PUB-08',
      status: 'monitoring-surface-runtime',
      organizes_only: true,
    },
  }
}

function toHistoryView(history: {
  history_id: string
  library_id: string
  entries: readonly LibraryHistoryEntry[]
}): LibraryHistory {
  return {
    history_id: history.history_id,
    library_id: history.library_id,
    entries: history.entries.map((e) => ({ ...e })),
    empty: history.entries.length === 0,
    metadata: {
      wired: true,
      phase: 'PR-PUB-08',
      status: 'monitoring-surface-runtime',
      append_only: true,
    },
  }
}

export function createLibraryService(
  deps: LibraryServiceDeps,
): LibraryServicePort {
  const createId = deps.createId ?? defaultId
  const now = deps.now ?? defaultNow
  const repo = deps.library

  async function requireLibrary(libraryId: string): Promise<LibraryRecord> {
    const library = await repo.getLibrary(libraryId)
    if (!library) return notFound('Library', libraryId)
    return library
  }

  async function requireItem(itemId: string): Promise<LibraryItemRecord> {
    const item = await repo.getItem(itemId)
    if (!item) return notFound('LibraryItem', itemId)
    return item
  }

  async function append(
    libraryId: string,
    event: string,
    opts: {
      state?: LibraryHistoryEntry['state']
      reason?: string | null
      item_id?: string | null
      target_ref?: string | null
    } = {},
  ): Promise<void> {
    await repo.appendHistory(libraryId, {
      event,
      at: now(),
      state: opts.state ?? null,
      reason: opts.reason ?? null,
      item_id: opts.item_id ?? null,
      target_ref: opts.target_ref ?? null,
    })
  }

  async function counts(libraryId: string) {
    const [items, collections, folders] = await Promise.all([
      repo.listItems(libraryId),
      repo.listCollections(libraryId),
      repo.listFolders(libraryId),
    ])
    return {
      items,
      itemCount: items.length,
      collectionCount: collections.length,
      folderCount: folders.length,
    }
  }

  async function placeItems(
    libraryId: string,
    folderId: string | null,
    collectionId: string | null,
    inputs: readonly StructuralItemInput[],
  ): Promise<number> {
    const at = now()
    let placed = 0
    for (const input of inputs) {
      const item: LibraryItemRecord = {
        item_id: createId(),
        library_id: libraryId,
        label: input.label,
        state: 'draft',
        folder_id: folderId,
        collection_id: collectionId,
        publication_ref: input.publication_ref,
        asset_ref: input.asset_ref,
        history_ref: input.history_ref,
        created_at: at,
        updated_at: at,
      }
      await repo.saveItem(item)
      await append(libraryId, 'item_placed', {
        state: 'draft',
        item_id: item.item_id,
        target_ref: collectionId ?? folderId,
      })
      placed += 1
    }
    return placed
  }

  return {
    async createLibrary(need: LibraryNeed): Promise<LibraryView> {
      if (!need?.scope?.workspace_id) {
        return invalidInput('createLibrary', 'workspace_id é obrigatório')
      }

      const existing = await repo.findLibraryByScope(need.scope)
      if (existing) {
        return invalidInput(
          'createLibrary',
          `biblioteca já existe para o scope (${existing.library_id})`,
        )
      }

      const at = now()
      const library: LibraryRecord = {
        library_id: createId(),
        workspace_id: need.scope.workspace_id,
        user_id: need.scope.user_id,
        scope: need.scope.scope,
        label: need.label,
        created_at: at,
        updated_at: at,
      }
      await repo.saveLibrary(library)
      await repo.saveHistory({
        history_id: createId(),
        library_id: library.library_id,
        entries: [],
      })
      await append(library.library_id, 'library_created', {
        target_ref: library.library_id,
      })

      return toLibraryView(library, 0, 0, 0)
    },

    async createCollection(
      input: CreateCollectionInput,
    ): Promise<CollectionView> {
      if (!input?.library_id) {
        return invalidInput('createCollection', 'library_id é obrigatório')
      }
      await requireLibrary(input.library_id)

      if (input.folder_id) {
        const folder = await repo.getFolder(input.folder_id)
        if (!folder || folder.library_id !== input.library_id) {
          return notFound('Folder', input.folder_id)
        }
      }

      const at = now()
      const collection: CollectionRecord = {
        collection_id: createId(),
        library_id: input.library_id,
        label: input.label,
        folder_id: input.folder_id,
        created_at: at,
        updated_at: at,
      }
      await repo.saveCollection(collection)
      await append(input.library_id, 'collection_created', {
        target_ref: collection.collection_id,
      })

      const placed = await placeItems(
        input.library_id,
        input.folder_id,
        collection.collection_id,
        input.items ?? [],
      )

      return toCollectionView(collection, placed)
    },

    async createFolder(input: CreateFolderInput): Promise<FolderView> {
      if (!input?.library_id) {
        return invalidInput('createFolder', 'library_id é obrigatório')
      }
      await requireLibrary(input.library_id)

      if (input.parent_folder_id) {
        const parent = await repo.getFolder(input.parent_folder_id)
        if (!parent || parent.library_id !== input.library_id) {
          return notFound('Folder', input.parent_folder_id)
        }
      }

      const at = now()
      const folder: FolderRecord = {
        folder_id: createId(),
        library_id: input.library_id,
        label: input.label,
        parent_folder_id: input.parent_folder_id,
        created_at: at,
        updated_at: at,
      }
      await repo.saveFolder(folder)
      await append(input.library_id, 'folder_created', {
        target_ref: folder.folder_id,
      })

      const placed = await placeItems(
        input.library_id,
        folder.folder_id,
        null,
        input.items ?? [],
      )

      return toFolderView(folder, placed)
    },

    async moveItem(
      itemId: string,
      destination: MoveItemDestination,
    ): Promise<LibraryItemView> {
      const item = await requireItem(itemId)
      if (!canMoveLibraryItem(item.state)) {
        return invalidState('LibraryItem', itemId, 'move', item.state)
      }

      if (destination.folder_id) {
        const folder = await repo.getFolder(destination.folder_id)
        if (!folder || folder.library_id !== item.library_id) {
          return notFound('Folder', destination.folder_id)
        }
      }
      if (destination.collection_id) {
        const collection = await repo.getCollection(destination.collection_id)
        if (!collection || collection.library_id !== item.library_id) {
          return notFound('Collection', destination.collection_id)
        }
      }

      const updated: LibraryItemRecord = {
        ...item,
        folder_id: destination.folder_id,
        collection_id: destination.collection_id,
        updated_at: now(),
      }
      await repo.saveItem(updated)
      await append(item.library_id, 'item_moved', {
        state: updated.state,
        item_id: itemId,
        target_ref: destination.collection_id ?? destination.folder_id,
      })
      return toItemView(updated)
    },

    async archiveItem(
      itemId: string,
      reason: string | null = null,
    ): Promise<LibraryItemView> {
      const item = await requireItem(itemId)
      if (!canArchiveLibraryItem(item.state)) {
        return invalidState('LibraryItem', itemId, 'archive', item.state)
      }
      const updated: LibraryItemRecord = {
        ...item,
        state: 'archived',
        updated_at: now(),
      }
      await repo.saveItem(updated)
      await append(item.library_id, 'item_archived', {
        state: 'archived',
        reason,
        item_id: itemId,
      })
      return toItemView(updated)
    },

    async restoreItem(itemId: string): Promise<LibraryItemView> {
      const item = await requireItem(itemId)
      if (!canRestoreLibraryItem(item.state)) {
        return invalidState('LibraryItem', itemId, 'restore', item.state)
      }
      const updated: LibraryItemRecord = {
        ...item,
        state: 'draft',
        updated_at: now(),
      }
      await repo.saveItem(updated)
      await append(item.library_id, 'item_restored', {
        state: 'draft',
        item_id: itemId,
      })
      return toItemView(updated)
    },

    async listItems(libraryId: string): Promise<readonly LibraryItemView[]> {
      await requireLibrary(libraryId)
      const items = await repo.listItems(libraryId)
      return items.map(toItemView)
    },

    async resolveCurrent(
      scope: ProductPublicationScope,
    ): Promise<LibrarySummary> {
      if (!scope?.workspace_id) {
        return invalidInput('resolveCurrent', 'workspace_id é obrigatório')
      }
      const library = await repo.findLibraryByScope(scope)
      if (!library) {
        return notFound(
          'Library',
          `${scope.workspace_id}/${scope.user_id ?? '-'}/${scope.scope ?? '-'}`,
        )
      }
      const { items, collectionCount, folderCount } = await counts(
        library.library_id,
      )
      return toSummary(library, items, collectionCount, folderCount)
    },

    async getLibrary(scope: ProductPublicationScope): Promise<LibraryView> {
      if (!scope?.workspace_id) {
        return invalidInput('getLibrary', 'workspace_id é obrigatório')
      }
      const library = await repo.findLibraryByScope(scope)
      if (!library) {
        return notFound(
          'Library',
          `${scope.workspace_id}/${scope.user_id ?? '-'}/${scope.scope ?? '-'}`,
        )
      }
      const { itemCount, collectionCount, folderCount } = await counts(
        library.library_id,
      )
      return toLibraryView(library, itemCount, collectionCount, folderCount)
    },

    async getItem(itemId: string): Promise<LibraryItemView> {
      const item = await requireItem(itemId)
      return toItemView(item)
    },

    async getHistory(libraryId: string): Promise<LibraryHistory> {
      await requireLibrary(libraryId)
      const history = await repo.getHistory(libraryId)
      if (!history) return notFound('LibraryHistory', libraryId)
      return toHistoryView(history)
    },
  }
}
