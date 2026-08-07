/**
 * knowledge_layer/ports/ingestion.port — contrato público IngestionService.
 */

import type {
  KlIngestionJobView,
  KlStartIngestionInput,
} from './public-types'

export type IngestionServicePort = {
  /**
   * Inicia job de ingestão (orquestra Aggregate Job em memória).
   * Sem persistência SQL nesta PR.
   */
  start(input: KlStartIngestionInput): KlIngestionJobView

  /** Consulta job por id. Persistência: wiring futuro. */
  getJob(jobId: string): Promise<KlIngestionJobView | null>

  /** Acompanha progresso a partir de visão já materializada. */
  getProgress(job: KlIngestionJobView): {
    job_id: string
    job_state: KlIngestionJobView['job_state']
    current_stage: string | null
    completed_stages: readonly string[]
    freeze_completed: boolean
    terminal: boolean
  }
}
