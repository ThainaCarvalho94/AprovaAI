/**
 * knowledge_layer/services/ingestion.service — IngestionService (PR-KL-06).
 *
 * Orquestra Ingestion Job Aggregate (PR-KL-04) sem SQL / sem OCR / sem embeddings.
 */

import {
  createIngestionJob,
  isJobTerminal,
  type KlIngestionJobSnapshot,
} from '../processing'
import type { IngestionServicePort } from '../ports/ingestion.port'
import type {
  KlIngestionJobView,
  KlStartIngestionInput,
} from '../ports/public-types'
import { notWired } from './errors'

function toPublicJobView(snapshot: KlIngestionJobSnapshot): KlIngestionJobView {
  return {
    job_id: snapshot.ingestion_job_id,
    document_id: snapshot.document_id,
    version_id: snapshot.version_id,
    source_id: snapshot.source_id,
    job_state: snapshot.job_state,
    current_stage: snapshot.current_stage,
    completed_stages: [...snapshot.completed_stages],
    freeze_completed: snapshot.freeze_completed,
    failure_reason: snapshot.failure_reason,
  }
}

export function createIngestionService(): IngestionServicePort {
  return {
    start(input: KlStartIngestionInput): KlIngestionJobView {
      const job = createIngestionJob({
        ingestion_job_id: input.job_id,
        source_id: input.source_id,
        document_id: input.document_id,
        version_id: input.version_id,
        asset_id: input.asset_id ?? null,
        correlation_id: input.correlation_id ?? null,
      })
      return toPublicJobView(job)
    },

    async getJob(_jobId: string): Promise<KlIngestionJobView | null> {
      return notWired('IngestionService.getJob')
    },

    getProgress(job: KlIngestionJobView) {
      return {
        job_id: job.job_id,
        job_state: job.job_state,
        current_stage: job.current_stage,
        completed_stages: job.completed_stages,
        freeze_completed: job.freeze_completed,
        terminal: isJobTerminal(job.job_state),
      }
    },
  }
}
