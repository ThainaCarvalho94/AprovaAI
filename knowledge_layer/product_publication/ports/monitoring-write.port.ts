/**
 * knowledge_layer/product_publication/ports/monitoring-write.port
 *
 * Escrita estrutural das projeções de pipeline (PR-PUB-08).
 * Sem SQL, sem Storage, sem mutação de Acquisition.
 * Histórico é append-only.
 */

import type {
  PipelineHistoryRecord,
  PipelineProjectionRecord,
} from './monitoring-records'
import type { PipelineHistoryEntry } from './public-types'

export type MonitoringWritePort = {
  saveProjection(record: PipelineProjectionRecord): Promise<void>

  saveHistory(history: PipelineHistoryRecord): Promise<void>

  /** Append-only: acrescenta entrada ao histórico da projeção. */
  appendHistory(
    projectionId: string,
    entry: PipelineHistoryEntry,
  ): Promise<PipelineHistoryRecord>
}
