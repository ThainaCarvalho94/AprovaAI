/**
 * knowledge_layer/acquisition/internal/in-memory-job-store
 *
 * Store em memória do Acquisition Job (PR-KA-02 / PR-KA-03).
 * Sem SQL, sem storage físico, sem providers externos.
 */

import type {
  AcquisitionJobPort,
  AcquisitionJobRecord,
} from '../ports/acquisition-job.port'
import type { AcquisitionJobHistoryEntry } from '../ports/public-types'

export function createInMemoryAcquisitionJobStore(): AcquisitionJobPort {
  const jobs = new Map<string, AcquisitionJobRecord>()

  return {
    async save(job: AcquisitionJobRecord): Promise<void> {
      jobs.set(job.job_id, {
        ...job,
        history: job.history.map((h) => ({ ...h })),
        scope: { ...job.scope },
      })
    },

    async get(jobId: string): Promise<AcquisitionJobRecord | null> {
      const row = jobs.get(jobId)
      if (!row) return null
      return {
        ...row,
        history: row.history.map((h) => ({ ...h })),
        scope: { ...row.scope },
      }
    },

    async appendHistory(
      jobId: string,
      entry: AcquisitionJobHistoryEntry,
    ): Promise<AcquisitionJobRecord> {
      const row = jobs.get(jobId)
      if (!row) {
        throw new Error(`AcquisitionJob not found: ${jobId}`)
      }
      const next: AcquisitionJobRecord = {
        ...row,
        state: entry.state,
        reason: entry.reason ?? row.reason,
        updated_at: entry.at,
        history: [...row.history, { ...entry }],
        scope: { ...row.scope },
      }
      jobs.set(jobId, next)
      return {
        ...next,
        history: next.history.map((h) => ({ ...h })),
        scope: { ...next.scope },
      }
    },
  }
}
