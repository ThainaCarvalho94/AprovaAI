/**
 * knowledge_layer/product_publication/ports/monitoring-records
 *
 * Registros estruturais do Job Queue & Visual Pipeline Runtime (PR-PUB-08).
 * Projeções apenas — sem verdade canônica de Job, sem SQL, sem Storage.
 */

import type {
  PipelineHistoryEntry,
  PipelineStage,
  ProductPublicationScope,
} from './public-types'

/** Projeção visual de pipeline (append-only history). */
export type PipelineProjectionRecord = {
  projection_id: string
  job_ref: string
  import_ref: string | null
  stage: PipelineStage
  acquisition_state: string | null
  scope: ProductPublicationScope
  reason: string | null
  created_at: string
  updated_at: string
}

/** Trilha append-only de atualizações de projeção. */
export type PipelineHistoryRecord = {
  history_id: string
  projection_id: string
  entries: PipelineHistoryEntry[]
}
