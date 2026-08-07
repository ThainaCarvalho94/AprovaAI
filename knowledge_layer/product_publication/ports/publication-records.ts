/**
 * knowledge_layer/product_publication/ports/publication-records
 *
 * Registros estruturais do Publication Product Runtime (PR-PUB-08).
 * Decisão de publicação de produto — sem verdade canônica, sem SQL, sem Storage.
 */

import type {
  ProductPublicationScope,
  PublicationHistoryEntry,
  PublicationStatus,
} from './public-types'

/** Registro estrutural de publicação de produto. */
export type PublicationRecord = {
  publication_id: string
  job_ref: string
  item_ref: string | null
  status: PublicationStatus
  acquisition_state: string | null
  scope: ProductPublicationScope
  reason: string | null
  channel_hint: string | null
  created_at: string
  updated_at: string
}

/** Trilha append-only de eventos de publicação. */
export type PublicationHistoryRecord = {
  history_id: string
  publication_id: string
  entries: PublicationHistoryEntry[]
}
