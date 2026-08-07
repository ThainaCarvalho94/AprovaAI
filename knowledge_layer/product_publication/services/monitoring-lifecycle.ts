/**
 * knowledge_layer/product_publication/services/monitoring-lifecycle
 *
 * Mapeamento Acquisition Job State → Pipeline Stage visual (PR-PUB-08).
 * Projeção apenas — nunca executa Validation / Normalization / Extraction /
 * Publication Preparation / Publication.
 */

import type { PipelineStage } from '../ports/public-types'

/** Caminho feliz do pipeline visual (Failed é lateral). */
export const PIPELINE_HAPPY_PATH: readonly PipelineStage[] = [
  'queued',
  'waiting_validation',
  'waiting_normalization',
  'waiting_extraction',
  'waiting_publication_preparation',
  'ready_for_publication',
  'completed',
] as const

/**
 * Projeta estado Acquisition (string opaca) → estágio visual.
 * Estados desconhecidos → queued (ainda não avançou no pipeline observável).
 */
export function projectAcquisitionStateToStage(
  acquisitionState: string | null | undefined,
): PipelineStage {
  if (!acquisitionState) return 'queued'

  switch (acquisitionState) {
    case 'rejected':
    case 'validation_failed':
      return 'failed'

    case 'created':
    case 'pending':
    case 'accepted':
      return 'queued'

    case 'ready_for_validation':
      return 'waiting_validation'

    case 'validation_passed':
    case 'ready_for_normalization':
      return 'waiting_normalization'

    case 'normalized':
    case 'ready_for_extraction':
      return 'waiting_extraction'

    case 'extracted':
    case 'ready_for_publication_preparation':
      return 'waiting_publication_preparation'

    case 'publication_prepared':
      return 'ready_for_publication'

    case 'ready_for_publication':
      return 'completed'

    default:
      return 'queued'
  }
}

export function pipelineStageIndex(stage: PipelineStage): number {
  if (stage === 'failed') return -1
  return PIPELINE_HAPPY_PATH.indexOf(stage)
}

export function pipelinePercent(stage: PipelineStage): number {
  if (stage === 'failed') return 0
  const idx = pipelineStageIndex(stage)
  if (idx < 0) return 0
  const last = PIPELINE_HAPPY_PATH.length - 1
  return Math.round((idx / last) * 100)
}

/** Failed não marca estágios posteriores como reached (sem vazar intermediários). */
export function buildPipelineStageFlags(stage: PipelineStage): readonly {
  stage: PipelineStage
  reached: boolean
  current: boolean
}[] {
  if (stage === 'failed') {
    return PIPELINE_HAPPY_PATH.map((s) => ({
      stage: s,
      reached: false,
      current: false,
    }))
  }

  const currentIdx = pipelineStageIndex(stage)
  return PIPELINE_HAPPY_PATH.map((s, idx) => ({
    stage: s,
    reached: idx <= currentIdx,
    current: idx === currentIdx,
  }))
}
