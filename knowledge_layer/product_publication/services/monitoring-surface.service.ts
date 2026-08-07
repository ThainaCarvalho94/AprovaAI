/**
 * knowledge_layer/product_publication/services/monitoring-surface.service
 *
 * PR-PUB-08: Monitoring Surface Runtime — superfície pública de consulta.
 * Reutiliza Monitoring Runtime + Publication Runtime.
 * Observa Jobs via KS.acquisition.resolveJob (somente leitura).
 * Nunca altera estados. Nunca publica. Nunca processa.
 * Sem upload, Storage, OCR, Search, Intelligence ou UI.
 */

import type { AcquisitionMonitoringPort } from '../ports/acquisition-monitoring.port'
import type { MonitoringSurfaceRepositoryPort } from '../ports/monitoring-surface-repository.port'
import type { MonitoringSurfacePort } from '../ports/monitoring-surface.port'
import type {
  MonitoringJobView,
  MonitoringPublicationView,
  MonitoringSummary,
  MonitoringSurfaceItem,
  MonitoringSurfaceView,
  ProductPublicationScope,
} from '../ports/public-types'
import { KlProductPublicationError } from './errors'
import { projectAcquisitionStateToStage } from './monitoring-lifecycle'
import {
  isActivePipelineStage,
  isFailedPipelineStage,
  MONITORING_SURFACE_STATUS,
} from './monitoring-surface-lifecycle'

export type MonitoringSurfaceServiceDeps = {
  /** Facade somente leitura (Monitoring + Publication). */
  surface: MonitoringSurfaceRepositoryPort
  /** KS.acquisition.resolveJob — observação; nunca muta Job. */
  acquisition: AcquisitionMonitoringPort
}

function invalidInput(op: string, detail: string): never {
  throw new KlProductPublicationError(
    'INVALID_INPUT',
    `MonitoringSurfaceService.${op}: ${detail}`,
  )
}

function notFound(entity: string, id: string): never {
  throw new KlProductPublicationError(
    'NOT_FOUND',
    `MonitoringSurfaceService: ${entity} não encontrado: ${id}`,
  )
}

const SURFACE_META = {
  wired: true as const,
  phase: 'PR-PUB-08' as const,
  status: 'monitoring-surface-runtime' as const,
  read_only: true as const,
  owns_job_truth: false as const,
  monitoring_surface: true as const,
  mutates_states: false as const,
  publishes: false as const,
  processing: false as const,
  upload: false as const,
  search: false as const,
  intelligence: false as const,
}

function toJobView(input: {
  job_ref: string
  projection_id: string | null
  stage: MonitoringJobView['stage']
  acquisition_state: string | null
  import_ref: string | null
  active: boolean
  failed: boolean
  reason: string | null
}): MonitoringJobView {
  return {
    job_ref: input.job_ref,
    projection_id: input.projection_id,
    stage: input.stage,
    acquisition_state: input.acquisition_state,
    import_ref: input.import_ref,
    active: input.active,
    failed: input.failed,
    reason: input.reason,
    empty: false,
    metadata: { ...SURFACE_META },
  }
}

function toPublicationView(input: {
  publication_id: string
  job_ref: string
  item_ref: string | null
  status: MonitoringPublicationView['status']
  acquisition_state: string | null
  published: boolean
  reason: string | null
}): MonitoringPublicationView {
  return {
    publication_id: input.publication_id,
    job_ref: input.job_ref,
    item_ref: input.item_ref,
    status: input.status,
    acquisition_state: input.acquisition_state,
    published: input.published,
    reason: input.reason,
    empty: false,
    metadata: { ...SURFACE_META },
  }
}

function buildSummary(
  scope: ProductPublicationScope,
  jobs: readonly MonitoringJobView[],
  publications: readonly MonitoringPublicationView[],
): MonitoringSummary {
  const active = jobs.filter((j) => j.active).length
  const failed = jobs.filter((j) => j.failed).length
  const published = publications.filter((p) => p.published).length
  return {
    workspace_id: scope.workspace_id,
    active_jobs: active,
    failed_jobs: failed,
    published_items: published,
    projection_count: jobs.length,
    healthy: failed === 0,
    empty: jobs.length === 0 && publications.length === 0,
    metadata: {
      wired: true,
      phase: 'PR-PUB-08',
      status: 'monitoring-surface-runtime',
      read_only: true,
      monitoring_surface: true,
      owns_job_truth: false,
    },
  }
}

function buildItems(
  jobs: readonly MonitoringJobView[],
  publications: readonly MonitoringPublicationView[],
): MonitoringSurfaceItem[] {
  const items: MonitoringSurfaceItem[] = []
  for (const job of jobs) {
    items.push({
      kind: 'job',
      ref: job.job_ref,
      status: job.stage ?? job.acquisition_state ?? MONITORING_SURFACE_STATUS,
      stage: job.stage,
      acquisition_state: job.acquisition_state,
      reason: job.reason,
    })
  }
  for (const pub of publications) {
    items.push({
      kind: 'publication',
      ref: pub.publication_id,
      status: pub.status,
      stage: null,
      acquisition_state: pub.acquisition_state,
      reason: pub.reason,
    })
  }
  return items
}

function toSurfaceView(
  scope: ProductPublicationScope,
  jobs: readonly MonitoringJobView[],
  publications: readonly MonitoringPublicationView[],
): MonitoringSurfaceView {
  const summary = buildSummary(scope, jobs, publications)
  return {
    scope: {
      workspace_id: scope.workspace_id,
      user_id: scope.user_id ?? null,
      scope: scope.scope ?? null,
    },
    summary,
    jobs,
    publications,
    items: buildItems(jobs, publications),
    empty: summary.empty,
    metadata: { ...SURFACE_META },
  }
}

export function createMonitoringSurfaceService(
  deps: MonitoringSurfaceServiceDeps,
): MonitoringSurfacePort {
  const repo = deps.surface
  const acquisition = deps.acquisition

  async function resolveJob(jobRef: string): Promise<MonitoringJobView> {
    if (!jobRef) {
      return invalidInput('resolveJob', 'job_ref é obrigatório')
    }

    const local = await repo.getJobRecord(jobRef)
    let acquisitionState = local?.acquisition_state ?? null
    let stage = local?.stage ?? null
    let reason = local?.reason ?? null

    // Observação KS — nunca muta Job nem projeção.
    try {
      const job = await acquisition.resolveJob(jobRef)
      acquisitionState = job.state
      stage = projectAcquisitionStateToStage(job.state)
      reason = job.reason ?? reason
    } catch {
      if (!local) return notFound('Job', jobRef)
      // Soft: projeção local permanece; Acquisition indisponível.
    }

    return toJobView({
      job_ref: jobRef,
      projection_id: local?.projection_id ?? null,
      stage,
      acquisition_state: acquisitionState,
      import_ref: local?.import_ref ?? null,
      active: isActivePipelineStage(stage),
      failed: isFailedPipelineStage(stage),
      reason,
    })
  }

  async function resolvePublication(
    publicationRef: string,
  ): Promise<MonitoringPublicationView> {
    if (!publicationRef) {
      return invalidInput(
        'resolvePublication',
        'publication_ref é obrigatório',
      )
    }
    const record = await repo.getPublicationRecord(publicationRef)
    if (!record) return notFound('Publication', publicationRef)
    return toPublicationView(record)
  }

  async function listActiveJobs(
    scope: ProductPublicationScope,
  ): Promise<readonly MonitoringJobView[]> {
    if (!scope?.workspace_id) {
      return invalidInput('listActiveJobs', 'workspace_id é obrigatório')
    }
    const rows = await repo.listJobRecords(scope)
    const views: MonitoringJobView[] = []
    for (const row of rows) {
      if (!row.active) continue
      const view = await resolveJob(row.job_ref)
      if (view.active) views.push(view)
    }
    return views
  }

  async function listPublishedItems(
    scope: ProductPublicationScope,
  ): Promise<readonly MonitoringPublicationView[]> {
    if (!scope?.workspace_id) {
      return invalidInput('listPublishedItems', 'workspace_id é obrigatório')
    }
    const rows = await repo.listPublicationRecords(scope)
    return rows.filter((r) => r.published).map(toPublicationView)
  }

  async function buildMonitoringView(
    scope: ProductPublicationScope,
  ): Promise<MonitoringSurfaceView> {
    if (!scope?.workspace_id) {
      return invalidInput('buildMonitoringView', 'workspace_id é obrigatório')
    }

    const jobRecords = await repo.listJobRecords(scope)
    const jobs: MonitoringJobView[] = []
    for (const row of jobRecords) {
      jobs.push(await resolveJob(row.job_ref))
    }

    const publicationRecords = await repo.listPublicationRecords(scope)
    const publications = publicationRecords.map(toPublicationView)

    return toSurfaceView(scope, jobs, publications)
  }

  async function resolveMonitoring(
    scope: ProductPublicationScope,
  ): Promise<MonitoringSurfaceView> {
    if (!scope?.workspace_id) {
      return invalidInput('resolveMonitoring', 'workspace_id é obrigatório')
    }
    // Fluxo: resolveMonitoring → resolveJob → resolvePublication → buildMonitoringView
    return buildMonitoringView(scope)
  }

  return {
    resolveMonitoring,
    resolveJob,
    resolvePublication,
    listActiveJobs,
    listPublishedItems,
    buildMonitoringView,
  }
}
