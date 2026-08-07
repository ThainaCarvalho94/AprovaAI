/**
 * knowledge_layer/product_publication/ports/library-records
 *
 * Registros estruturais do domínio conceitual da Biblioteca (PR-PUB-03).
 * Todas as entidades são estruturais — nenhuma persistência SQL / Storage.
 */

import type {
  LibraryHistoryEntry,
  ProductPublicationScope,
  ProductPublicationState,
} from './public-types'

/** Library — raiz organizacional do workspace. */
export type LibraryRecord = {
  library_id: string
  workspace_id: string
  user_id: string | null
  scope: string | null
  label: string | null
  created_at: string
  updated_at: string
}

/** Collection — agrupamento intencional (projeção; não Aggregate canônico). */
export type CollectionRecord = {
  collection_id: string
  library_id: string
  label: string | null
  folder_id: string | null
  created_at: string
  updated_at: string
}

/** Folder — agrupamento hierárquico de superfície. */
export type FolderRecord = {
  folder_id: string
  library_id: string
  label: string | null
  parent_folder_id: string | null
  created_at: string
  updated_at: string
}

/**
 * LibraryItem — slot organizacional de artefato.
 * Referências opacas apenas — nunca bytes, nunca publicação.
 */
export type LibraryItemRecord = {
  item_id: string
  library_id: string
  label: string | null
  state: ProductPublicationState
  folder_id: string | null
  collection_id: string | null
  publication_ref: string | null
  asset_ref: string | null
  history_ref: string | null
  created_at: string
  updated_at: string
}

/** Trilha append-only de eventos organizacionais da biblioteca. */
export type LibraryHistoryRecord = {
  history_id: string
  library_id: string
  entries: LibraryHistoryEntry[]
}

export type LibraryScopeKey = ProductPublicationScope
