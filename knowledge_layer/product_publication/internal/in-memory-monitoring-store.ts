/**
 * knowledge_layer/product_publication/internal/in-memory-monitoring-store
 *
 * Store em memória das projeções de pipeline (PR-PUB-08).
 * Sem SQL, sem Storage físico, sem providers externos, sem upload.
 */

import type {
  PipelineHistoryRecord,
  PipelineProjectionRecord,
  MonitoringRepositoryPort,
} from '../ports/monitoring-repository.port'
import type {
  PipelineHistoryEntry,
  ProductPublicationScope,
} from '../ports/public-types'

function cloneProjection(row: PipelineProjectionRecord): PipelineProjectionRecord {
  return {
    ...row,
    scope: { ...row.scope },
  }
}

function cloneHistory(row: PipelineHistoryRecord): PipelineHistoryRecord {
  return {
    ...row,
    entries: row.entries.map((e) => ({ ...e })),
  }
}

export function createInMemoryMonitoringStore(): MonitoringRepositoryPort {
  const projections = new Map<string, PipelineProjectionRecord>()
  const histories = new Map<string, PipelineHistoryRecord>()

  return {
    async getProjection(
      projectionId: string,
    ): Promise<PipelineProjectionRecord | null> {
      const row = projections.get(projectionId)
      return row ? cloneProjection(row) : null
    },

    async listProjections(
      scope: ProductPublicationScope,
    ): Promise<readonly PipelineProjectionRecord[]> {
      return [...projections.values()]
        .filter(
          (row) =>
            row.scope.workspace_id === scope.workspace_id &&
            row.scope.user_id === scope.user_id &&
            row.scope.scope === scope.scope,
        )
        .map(cloneProjection)
    },

    async findProjectionByJobRef(
      jobRef: string,
    ): Promise<PipelineProjectionRecord | null> {
      for (const row of projections.values()) {
        if (row.job_ref === jobRef) return cloneProjection(row)
      }
      return null
    },

    async getHistory(
      projectionId: string,
    ): Promise<PipelineHistoryRecord | null> {
      const row = histories.get(projectionId)
      return row ? cloneHistory(row) : null
    },

    async saveProjection(record: PipelineProjectionRecord): Promise<void> {
      projections.set(record.projection_id, cloneProjection(record))
    },

    async saveHistory(history: PipelineHistoryRecord): Promise<void> {
      histories.set(history.projection_id, cloneHistory(history))
    },

    async appendHistory(
      projectionId: string,
      entry: PipelineHistoryEntry,
    ): Promise<PipelineHistoryRecord> {
      const current = histories.get(projectionId)
      if (!current) {
        throw new Error(
          `PipelineHistory não encontrado para append: ${projectionId}`,
        )
      }
      const next: PipelineHistoryRecord = {
        ...current,
        entries: [...current.entries, { ...entry }],
      }
      histories.set(projectionId, next)
      return cloneHistory(next)
    },
  }
}
