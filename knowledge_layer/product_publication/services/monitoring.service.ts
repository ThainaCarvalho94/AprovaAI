/**
 * knowledge_layer/product_publication/services/monitoring.service
 *
 * PR-PUB-08: Job Queue & Visual Pipeline Runtime.
 * Projeta progresso dos Imports/Jobs — nunca executa Validation,
 * Normalization, Extraction, Publication Preparation ou Publication.
 * Sem upload, Storage, OCR, processamento ou UI.
 */

import type { AcquisitionMonitoringPort } from '../ports/acquisition-monitoring.port'
import type { MonitoringRepositoryPort } from '../ports/monitoring-repository.port'
import type { PipelineProjectionRecord } from '../ports/monitoring-records'
import type { MonitoringServicePort } from '../ports/monitoring.port'
import type {
  JobProjection,
  MonitoringNeed,
  MonitoringView,
  PipelineHistoryEntry,
  PipelineProgress,
  PipelineProjection,
  ProductPublicationScope,
} from '../ports/public-types'
import { KlProductPublicationError } from './errors'
import {
  buildPipelineStageFlags,
  pipelinePercent,
  pipelineStageIndex,
  projectAcquisitionStateToStage,
} from './monitoring-lifecycle'

export type MonitoringServiceDeps = {
  monitoring: MonitoringRepositoryPort
  acquisition: AcquisitionMonitoringPort
  createId?: () => string
  now?: () => string
}

function defaultId(): string {
  return (
    globalThis.crypto?.randomUUID?.() ??
    `mon-${Date.now()}-${Math.random().toString(16).slice(2)}`
  )
}

function defaultNow(): string {
  return new Date().toISOString()
}

function invalidInput(op: string, detail: string): never {
  throw new KlProductPublicationError(
    'INVALID_INPUT',
    `MonitoringService.${op}: ${detail}`,
  )
}

function notFound(entity: string, id: string): never {
  throw new KlProductPublicationError(
    'NOT_FOUND',
    `MonitoringService: ${entity} não encontrado: ${id}`,
  )
}

function toProjectionView(record: PipelineProjectionRecord): PipelineProjection {
  return {
    projection_id: record.projection_id,
    job_ref: record.job_ref,
    import_ref: record.import_ref,
    stage: record.stage,
    acquisition_state: record.acquisition_state,
    scope: { ...record.scope },
    reason: record.reason,
    empty: false,
    metadata: {
      wired: true,
      phase: 'PR-PUB-08',
      status: 'monitoring-surface-runtime',
      projects_only: true,
      owns_job_truth: false,
      upload: false,
      processing: false,
      publication: false,
    },
  }
}

function toProgress(record: PipelineProjectionRecord): PipelineProgress {
  const failed = record.stage === 'failed'
  return {
    projection_id: record.projection_id,
    job_ref: record.job_ref,
    stage: record.stage,
    stage_index: pipelineStageIndex(record.stage),
    percent: pipelinePercent(record.stage),
    stages: buildPipelineStageFlags(record.stage),
    failed,
    empty: false,
    metadata: {
      wired: true,
      phase: 'PR-PUB-08',
      status: 'monitoring-surface-runtime',
      projects_only: true,
      owns_job_truth: false,
    },
  }
}

function toJobProjection(record: PipelineProjectionRecord): JobProjection {
  return {
    job_ref: record.job_ref,
    projection_id: record.projection_id,
    stage: record.stage,
    acquisition_state: record.acquisition_state,
    import_ref: record.import_ref,
    reason: record.reason,
    empty: false,
    metadata: {
      wired: true,
      phase: 'PR-PUB-08',
      status: 'monitoring-surface-runtime',
      projects_only: true,
      owns_job_truth: false,
    },
  }
}

export function createMonitoringService(
  deps: MonitoringServiceDeps,
): MonitoringServicePort {
  const createId = deps.createId ?? defaultId
  const now = deps.now ?? defaultNow
  const repo = deps.monitoring
  const acquisition = deps.acquisition

  async function requireProjection(
    projectionId: string,
  ): Promise<PipelineProjectionRecord> {
    const record = await repo.getProjection(projectionId)
    if (!record) return notFound('PipelineProjection', projectionId)
    return record
  }

  async function append(
    projectionId: string,
    event: string,
    opts: {
      stage?: PipelineHistoryEntry['stage']
      acquisition_state?: string | null
      reason?: string | null
    } = {},
  ): Promise<void> {
    await repo.appendHistory(projectionId, {
      event,
      at: now(),
      stage: opts.stage ?? null,
      acquisition_state: opts.acquisition_state ?? null,
      reason: opts.reason ?? null,
    })
  }

  return {
    async createProjection(need: MonitoringNeed): Promise<PipelineProjection> {
      if (!need?.scope?.workspace_id) {
        return invalidInput('createProjection', 'workspace_id é obrigatório')
      }
      if (!need.job_ref) {
        return invalidInput('createProjection', 'job_ref é obrigatório')
      }

      const job = await acquisition.resolveJob(need.job_ref)
      const stage = projectAcquisitionStateToStage(job.state)
      const at = now()
      const record: PipelineProjectionRecord = {
        projection_id: createId(),
        job_ref: need.job_ref,
        import_ref: need.import_ref,
        stage,
        acquisition_state: job.state,
        scope: {
          workspace_id: need.scope.workspace_id,
          user_id: need.scope.user_id ?? null,
          scope: need.scope.scope ?? null,
        },
        reason: job.reason ?? null,
        created_at: at,
        updated_at: at,
      }

      await repo.saveProjection(record)
      await repo.saveHistory({
        history_id: createId(),
        projection_id: record.projection_id,
        entries: [],
      })
      await append(record.projection_id, 'projection_created', {
        stage,
        acquisition_state: job.state,
        reason: job.reason ?? null,
      })

      return toProjectionView(record)
    },

    async updateProjection(projectionId: string): Promise<PipelineProjection> {
      const record = await requireProjection(projectionId)
      const job = await acquisition.resolveJob(record.job_ref)
      const stage = projectAcquisitionStateToStage(job.state)

      const updated: PipelineProjectionRecord = {
        ...record,
        stage,
        acquisition_state: job.state,
        reason: job.reason ?? null,
        updated_at: now(),
      }
      await repo.saveProjection(updated)
      await append(projectionId, 'projection_updated', {
        stage,
        acquisition_state: job.state,
        reason: job.reason ?? null,
      })
      return toProjectionView(updated)
    },

    async resolveProjection(projectionId: string): Promise<PipelineProjection> {
      const record = await requireProjection(projectionId)
      return toProjectionView(record)
    },

    async listProjections(
      scope: ProductPublicationScope,
    ): Promise<readonly PipelineProjection[]> {
      if (!scope?.workspace_id) {
        return invalidInput('listProjections', 'workspace_id é obrigatório')
      }
      const rows = await repo.listProjections(scope)
      return rows.map(toProjectionView)
    },

    async resolvePipeline(projectionId: string): Promise<PipelineProjection> {
      const record = await requireProjection(projectionId)
      return toProjectionView(record)
    },

    async getProgress(projectionId: string): Promise<PipelineProgress> {
      const record = await requireProjection(projectionId)
      return toProgress(record)
    },

    async getMonitoring(scope: ProductPublicationScope): Promise<MonitoringView> {
      if (!scope?.workspace_id) {
        return invalidInput('getMonitoring', 'workspace_id é obrigatório')
      }
      const rows = await repo.listProjections(scope)
      const failed = rows.filter((r) => r.stage === 'failed').length
      const active = rows.filter(
        (r) => r.stage !== 'failed' && r.stage !== 'completed',
      ).length
      return {
        healthy: failed === 0,
        active_jobs: active,
        failed_jobs: failed,
        published_items: 0,
        projection_count: rows.length,
        empty: rows.length === 0,
        metadata: {
          wired: true,
          phase: 'PR-PUB-08',
          status: 'monitoring-surface-runtime',
          owns_job_truth: false,
          projects_only: true,
          publication: false,
          processing: false,
          upload: false,
        },
      }
    },

    async resolveJobProjection(projectionId: string): Promise<JobProjection> {
      const record = await requireProjection(projectionId)
      return toJobProjection(record)
    },
  }
}
