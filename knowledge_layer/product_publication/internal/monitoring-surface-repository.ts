/**
 * knowledge_layer/product_publication/internal/monitoring-surface-repository
 *
 * Facade somente leitura da Monitoring Surface (PR-PUB-08).
 * Compõe MonitoringReadPort + PublicationReadPort — sem store próprio,
 * sem SQL, sem Storage, sem mutação.
 */

import type { MonitoringReadPort } from '../ports/monitoring-read.port'
import type {
  MonitoringJobRecord,
  MonitoringPublicationRecord,
} from '../ports/monitoring-surface-records'
import type { MonitoringSurfaceRepositoryPort } from '../ports/monitoring-surface-repository.port'
import type { PublicationReadPort } from '../ports/publication-read.port'
import type { ProductPublicationScope } from '../ports/public-types'

function isActivePipelineStage(stage: string | null): boolean {
  if (!stage) return false
  return stage !== 'completed' && stage !== 'failed'
}

function isFailedPipelineStage(stage: string | null): boolean {
  return stage === 'failed'
}

export type MonitoringSurfaceRepositoryDeps = {
  monitoring: MonitoringReadPort
  publications: PublicationReadPort
}

function toJobRecord(projection: {
  projection_id: string
  job_ref: string
  import_ref: string | null
  stage: MonitoringJobRecord['stage']
  acquisition_state: string | null
  reason: string | null
  scope: ProductPublicationScope
}): MonitoringJobRecord {
  return {
    job_ref: projection.job_ref,
    projection_id: projection.projection_id,
    stage: projection.stage,
    acquisition_state: projection.acquisition_state,
    import_ref: projection.import_ref,
    active: isActivePipelineStage(projection.stage),
    failed: isFailedPipelineStage(projection.stage),
    reason: projection.reason,
    scope: { ...projection.scope },
  }
}

function toPublicationRecord(row: {
  publication_id: string
  job_ref: string
  item_ref: string | null
  status: MonitoringPublicationRecord['status']
  acquisition_state: string | null
  reason: string | null
  scope: ProductPublicationScope
}): MonitoringPublicationRecord {
  return {
    publication_id: row.publication_id,
    job_ref: row.job_ref,
    item_ref: row.item_ref,
    status: row.status,
    acquisition_state: row.acquisition_state,
    published: row.status === 'published',
    reason: row.reason,
    scope: { ...row.scope },
  }
}

/**
 * Cria repositório conceitual somente leitura sobre Monitoring + Publication.
 * Nunca escreve projeções nem publicações.
 */
export function createMonitoringSurfaceRepository(
  deps: MonitoringSurfaceRepositoryDeps,
): MonitoringSurfaceRepositoryPort {
  const monitoring = deps.monitoring
  const publications = deps.publications

  return {
    async listJobRecords(
      scope: ProductPublicationScope,
    ): Promise<readonly MonitoringJobRecord[]> {
      const rows = await monitoring.listProjections(scope)
      return rows.map(toJobRecord)
    },

    async getJobRecord(jobRef: string): Promise<MonitoringJobRecord | null> {
      const projection = await monitoring.findProjectionByJobRef(jobRef)
      if (!projection) return null
      return toJobRecord(projection)
    },

    async listPublicationRecords(
      scope: ProductPublicationScope,
    ): Promise<readonly MonitoringPublicationRecord[]> {
      const rows = await publications.listPublications(scope)
      return rows.map(toPublicationRecord)
    },

    async getPublicationRecord(
      publicationRef: string,
    ): Promise<MonitoringPublicationRecord | null> {
      const row = await publications.getPublication(publicationRef)
      if (!row) return null
      return toPublicationRecord(row)
    },
  }
}
