/**
 * knowledge_layer/acquisition/services/acquisition.service — AcquisitionService.
 *
 * PR-KA-02: lifecycle do Acquisition Job até ready_for_validation.
 * PR-KA-06: Validation + Normalization + Extraction + Publication Preparation.
 * createJob → pending → accept|reject → markReadyForValidation.
 * Sem upload, OCR inteligente, publication ou Search.
 */

import type { AcquisitionJobPort } from '../ports/acquisition-job.port'
import type { AcquisitionChannelPort } from '../ports/acquisition-channel.port'
import type { AcquisitionServicePort } from '../ports/acquisition.port'
import type { SourceServicePort } from '../ports/source.port'
import type {
  AcquisitionJobHistoryEntry,
  AcquisitionJobView,
  AcquisitionRequest,
  RegisteredSource,
} from '../ports/public-types'
import type { AcquisitionJobRecord } from '../ports/acquisition-job.port'
import {
  acquisitionInvalidChannel,
  acquisitionInvalidInput,
  acquisitionInvalidState,
  acquisitionNotFound,
} from './errors'
import {
  canTransitionAcquisitionJob,
  isAcquisitionJobTerminal,
} from './job-lifecycle'

export type AcquisitionServiceDeps = {
  jobs: AcquisitionJobPort
  channels: AcquisitionChannelPort
  source: SourceServicePort
  createId?: () => string
  now?: () => string
}

function defaultId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `job-${Date.now()}-${Math.random()}`
}

function defaultNow(): string {
  return new Date().toISOString()
}

function toView(
  job: AcquisitionJobRecord,
  source: RegisteredSource,
): AcquisitionJobView {
  return {
    job_id: job.job_id,
    state: job.state,
    channel: job.channel,
    source_id: job.source_id,
    source: {
      ...source,
      scope: { ...source.scope },
    },
    scope: { ...job.scope },
    format_hint: job.format_hint,
    history: job.history.map((h) => ({ ...h })),
    reason: job.reason,
    metadata: {
      wired: true,
      phase: 'PR-KA-06',
      status: 'publication-preparation-runtime',
      processing: false,
      publication: false,
      validation: true,
      normalization: true,
      extraction: true,
      publicationPreparation: true,
    },
  }
}

function historyEntry(
  state: AcquisitionJobHistoryEntry['state'],
  at: string,
  reason: string | null = null,
): AcquisitionJobHistoryEntry {
  return { state, at, reason }
}

export function createAcquisitionService(
  deps: AcquisitionServiceDeps,
): AcquisitionServicePort {
  const createId = deps.createId ?? defaultId
  const now = deps.now ?? defaultNow

  async function requireJob(jobId: string): Promise<AcquisitionJobRecord> {
    const job = await deps.jobs.get(jobId)
    if (!job) return acquisitionNotFound('AcquisitionJob', jobId)
    return job
  }

  async function transition(
    jobId: string,
    to: AcquisitionJobHistoryEntry['state'],
    reason: string | null = null,
  ): Promise<AcquisitionJobView> {
    const job = await requireJob(jobId)
    if (!canTransitionAcquisitionJob(job.state, to)) {
      return acquisitionInvalidState(
        'AcquisitionJob',
        jobId,
        `transição para ${to}`,
        job.state,
      )
    }
    if (isAcquisitionJobTerminal(job.state)) {
      return acquisitionInvalidState(
        'AcquisitionJob',
        jobId,
        `transição para ${to}`,
        `terminal (${job.state})`,
      )
    }

    const at = now()
    const updated = await deps.jobs.appendHistory(
      jobId,
      historyEntry(to, at, reason),
    )
    const source = await deps.source.resolveSource(updated.source_id)
    return toView(updated, source)
  }

  return {
    async createJob(request: AcquisitionRequest): Promise<AcquisitionJobView> {
      if (!request?.scope?.workspace_id) {
        return acquisitionInvalidInput(
          'AcquisitionService.createJob',
          'workspace_id é obrigatório',
        )
      }
      if (!(await deps.channels.isRegistered(request.channel))) {
        return acquisitionInvalidChannel(
          request.channel,
          'canal não registrado como intake estrutural',
        )
      }

      const source = await deps.source.registerSource({
        source: request.source,
        channel: request.channel,
        scope: request.scope,
      })

      const at = now()
      const jobId = createId()
      const created: AcquisitionJobRecord = {
        job_id: jobId,
        state: 'created',
        channel: request.channel,
        source_id: source.source_id,
        scope: {
          workspace_id: request.scope.workspace_id,
          user_id: request.scope.user_id ?? null,
          scope: request.scope.scope ?? null,
        },
        format_hint: request.format_hint ?? null,
        history: [historyEntry('created', at)],
        reason: null,
        created_at: at,
        updated_at: at,
      }
      await deps.jobs.save(created)

      const pendingAt = now()
      const pending = await deps.jobs.appendHistory(
        jobId,
        historyEntry('pending', pendingAt),
      )
      return toView(pending, source)
    },

    async accept(jobId: string): Promise<AcquisitionJobView> {
      return transition(jobId, 'accepted')
    },

    async reject(
      jobId: string,
      reason: string | null = null,
    ): Promise<AcquisitionJobView> {
      return transition(jobId, 'rejected', reason ?? 'rejected')
    },

    async markReadyForValidation(jobId: string): Promise<AcquisitionJobView> {
      return transition(jobId, 'ready_for_validation')
    },

    async getJob(jobId: string): Promise<AcquisitionJobView> {
      const job = await requireJob(jobId)
      const source = await deps.source.resolveSource(job.source_id)
      return toView(job, source)
    },
  }
}
