/**
 * knowledge_layer/product_publication/ports/monitoring-surface-read.port
 *
 * Leitura estrutural da Monitoring Surface (PR-PUB-08).
 * Agrega projeções (Monitoring Runtime) + publicações de produto.
 * Sem SQL, sem Storage, sem Aggregates canônicos, sem escrita.
 */

import type {
  MonitoringJobRecord,
  MonitoringPublicationRecord,
} from './monitoring-surface-records'
import type { ProductPublicationScope } from './public-types'

export type MonitoringSurfaceReadPort = {
  /** Lista Jobs projetados no escopo (ativos + falhos + concluídos). */
  listJobRecords(
    scope: ProductPublicationScope,
  ): Promise<readonly MonitoringJobRecord[]>

  /** Resolve registro de Job por job_ref (projeção local). */
  getJobRecord(jobRef: string): Promise<MonitoringJobRecord | null>

  /** Lista publicações de produto no escopo. */
  listPublicationRecords(
    scope: ProductPublicationScope,
  ): Promise<readonly MonitoringPublicationRecord[]>

  /** Resolve registro de publicação por publication_id. */
  getPublicationRecord(
    publicationRef: string,
  ): Promise<MonitoringPublicationRecord | null>
}
