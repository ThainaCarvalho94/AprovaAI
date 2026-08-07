/**
 * knowledge_layer/product_publication/ports/import-records
 *
 * Registros estruturais do Import Orchestration Runtime (PR-PUB-04).
 * Sem bytes, sem Storage, sem SQL, sem Asset físico.
 */

import type {
  ImportChannel,
  ImportHistoryEntry,
  ImportState,
  ProductPublicationScope,
} from './public-types'

/** Import — intenção de importação de produto (orquestração apenas). */
export type ImportRecord = {
  import_id: string
  state: ImportState
  scope: ProductPublicationScope
  channel: ImportChannel
  intent: string
  asset_ref: string | null
  source_label: string | null
  source_kind: 'official' | 'personal' | 'imported' | 'connector'
  format_hint: string | null
  library_id: string | null
  /** Source registrada via KS.acquisition.registerSource — nunca bytes. */
  source_ref: string | null
  /** Job Acquisition via KS.acquisition.createJob — referência opaca. */
  job_ref: string | null
  reason: string | null
  created_at: string
  updated_at: string
}

/** Trilha append-only de eventos de orquestração do import. */
export type ImportHistoryRecord = {
  history_id: string
  import_id: string
  entries: ImportHistoryEntry[]
}

export type ImportScopeKey = ProductPublicationScope
