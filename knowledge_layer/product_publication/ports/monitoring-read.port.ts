/**
 * knowledge_layer/product_publication/ports/monitoring-read.port
 *
 * Leitura estrutural das projeções de pipeline (PR-PUB-08).
 * Sem SQL, sem Storage, sem Aggregates canônicos.
 */

import type {
  PipelineHistoryRecord,
  PipelineProjectionRecord,
} from './monitoring-records'
import type { ProductPublicationScope } from './public-types'

export type MonitoringReadPort = {
  getProjection(
    projectionId: string,
  ): Promise<PipelineProjectionRecord | null>

  listProjections(
    scope: ProductPublicationScope,
  ): Promise<readonly PipelineProjectionRecord[]>

  /**
   * Localiza projeção por job_ref (PR-PUB-08 Monitoring Surface).
   * Somente leitura — nunca cria / atualiza projeção.
   */
  findProjectionByJobRef(
    jobRef: string,
  ): Promise<PipelineProjectionRecord | null>

  getHistory(projectionId: string): Promise<PipelineHistoryRecord | null>
}
