/**
 * knowledge_layer/acquisition/ports/acquisition-job.port — contrato AcquisitionJob.
 *
 * Persistência lógica do Job + histórico append-only.
 * Sem providers, sem storage físico, sem SQL.
 */

import type {
  AcquisitionChannel,
  AcquisitionJobHistoryEntry,
  AcquisitionJobState,
  AcquisitionScope,
} from './public-types'

/** Registro interno do Job — nunca Document/Version/Chunk. */
export type AcquisitionJobRecord = {
  job_id: string
  state: AcquisitionJobState
  channel: AcquisitionChannel
  source_id: string
  scope: AcquisitionScope
  /** Hint estrutural de formato — consumido por Validation (sem parsing). */
  format_hint: string | null
  history: AcquisitionJobHistoryEntry[]
  reason: string | null
  created_at: string
  updated_at: string
}

export type AcquisitionJobPort = {
  save(job: AcquisitionJobRecord): Promise<void>
  get(jobId: string): Promise<AcquisitionJobRecord | null>
  /** Append-only: acrescenta entrada de histórico ao Job existente. */
  appendHistory(
    jobId: string,
    entry: AcquisitionJobHistoryEntry,
  ): Promise<AcquisitionJobRecord>
}
