/**
 * PipelineProjectionReadPort — leitura estrutural da projeção E2E (PR-USER-03).
 *
 * Subconjunto read-only de PipelineProjectionPort.
 * Sem escrita. Sem store. Sem execução.
 */

import type {
  PipelineProjectionView,
  PipelineStageView,
  ProductFlowNeed,
} from './public-types'

export type PipelineProjectionReadPort = {
  resolvePipeline(need: ProductFlowNeed): Promise<PipelineProjectionView>
  resolveCurrentStage(need: ProductFlowNeed): Promise<PipelineStageView>
  resolveCompletedStages(need: ProductFlowNeed): Promise<PipelineStageView[]>
  resolvePendingStages(need: ProductFlowNeed): Promise<PipelineStageView[]>
}
