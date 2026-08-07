/**
 * knowledge_layer/product_publication/ports/history-records
 *
 * Registros estruturais do History & Versioning Surface (PR-PUB-08).
 * Histórico append-only de eventos de publicação de produto.
 * Nunca cria Version canônica; nunca muta Source / Document / Chunk / Foundation.
 */

import type {
  HistoryStatus,
  ProductPublicationScope,
  PublicationHistoryEntry,
} from './public-types'

/** Registro estrutural de histórico de produto (trilha append-only). */
export type HistoryRecord = {
  history_id: string
  publication_ref: string
  item_ref: string | null
  version_ref: string | null
  document_ref: string | null
  /** Opaque canonical version ref — nunca criada aqui. */
  canonical_version_ref: string | null
  status: HistoryStatus
  scope: ProductPublicationScope
  entries: PublicationHistoryEntry[]
  created_at: string
  updated_at: string
}

/**
 * Marcador de versão de superfície de produto (append-only).
 * Não é Version canônica Foundation — apenas referência opaca de superfície.
 */
export type PublicationVersionRecord = {
  version_ref: string
  history_id: string
  publication_ref: string
  item_ref: string | null
  document_ref: string | null
  canonical_version_ref: string | null
  sequence: number
  at: string
  scope: ProductPublicationScope
}
