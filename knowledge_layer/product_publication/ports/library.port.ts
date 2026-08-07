/**
 * knowledge_layer/product_publication/ports/library.port
 *
 * Contrato Library de produto (PR-PUB-03). Biblioteca = Knowledge organizado —
 * nunca pasta de Assets (PUB-01 / AP-PUB-02). Apenas organiza — nunca upload,
 * processamento ou publicação.
 */

import type {
  CollectionView,
  FolderView,
  LibraryHistory,
  LibraryItemView,
  LibraryNeed,
  LibrarySummary,
  LibraryView,
  ProductPublicationScope,
} from './public-types'

/** Entrada estrutural de item organizacional (refs opacas). */
export type StructuralItemInput = {
  label: string | null
  publication_ref: string | null
  asset_ref: string | null
  history_ref: string | null
}

export type CreateCollectionInput = {
  library_id: string
  label: string | null
  folder_id: string | null
  /** Itens estruturais a organizar nesta coleção — nunca bytes. */
  items?: readonly StructuralItemInput[]
}

export type CreateFolderInput = {
  library_id: string
  label: string | null
  parent_folder_id: string | null
  /** Itens estruturais a organizar nesta pasta — nunca bytes. */
  items?: readonly StructuralItemInput[]
}

export type MoveItemDestination = {
  folder_id: string | null
  collection_id: string | null
}

export type LibraryServicePort = {
  /** Cria biblioteca organizacional do workspace. */
  createLibrary(need: LibraryNeed): Promise<LibraryView>

  /** Cria coleção (projeção) sob a biblioteca. */
  createCollection(input: CreateCollectionInput): Promise<CollectionView>

  /** Cria pasta (projeção hierárquica) sob a biblioteca. */
  createFolder(input: CreateFolderInput): Promise<FolderView>

  /** Move item entre pasta/coleção (organização apenas). */
  moveItem(
    itemId: string,
    destination: MoveItemDestination,
  ): Promise<LibraryItemView>

  /** Arquiva item (estado organizacional archived). */
  archiveItem(
    itemId: string,
    reason?: string | null,
  ): Promise<LibraryItemView>

  /** Restaura item arquivado para draft. */
  restoreItem(itemId: string): Promise<LibraryItemView>

  /** Lista itens organizacionais da biblioteca. */
  listItems(libraryId: string): Promise<readonly LibraryItemView[]>

  /** Resolve a biblioteca current do scope. */
  resolveCurrent(scope: ProductPublicationScope): Promise<LibrarySummary>

  /** Obtém view da biblioteca do scope (compat / projeção). */
  getLibrary(scope: ProductPublicationScope): Promise<LibraryView>

  /** Obtém item de biblioteca. */
  getItem(itemId: string): Promise<LibraryItemView>

  /** Histórico organizacional append-only da biblioteca. */
  getHistory(libraryId: string): Promise<LibraryHistory>
}
