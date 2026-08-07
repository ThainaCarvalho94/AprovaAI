/**
 * knowledge_layer/product_publication/ports/monitoring-surface-records
 *
 * Registros estruturais da Monitoring Surface (PR-PUB-08).
 * Somente leitura — agregação de projeções + publicações de produto.
 * Nunca muta Job / Publication / Acquisition / Foundation.
 */

import type {
  PipelineStage,
  ProductPublicationScope,
  PublicationStatus,
} from './public-types'

/** Registro estrutural de Job observado na superfície de monitoramento. */
export type MonitoringJobRecord = {
  job_ref: string
  projection_id: string | null
  stage: PipelineStage | null
  acquisition_state: string | null
  import_ref: string | null
  active: boolean
  failed: boolean
  reason: string | null
  scope: ProductPublicationScope
}

/** Registro estrutural de publicação observada na superfície de monitoramento. */
export type MonitoringPublicationRecord = {
  publication_id: string
  job_ref: string
  item_ref: string | null
  status: PublicationStatus
  acquisition_state: string | null
  published: boolean
  reason: string | null
  scope: ProductPublicationScope
}
