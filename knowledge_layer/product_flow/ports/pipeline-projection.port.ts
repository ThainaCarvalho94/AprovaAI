/**
 * PipelineProjectionPort — projeção E2E do Real User Pipeline (PR-USER-03).
 *
 * Somente composição/projeção. Sem execução. Sem persistência. Sem Event Bus.
 */

import type {
  PipelineProjectionView,
  PipelineStageView,
  ProductFlowNeed,
} from './public-types'

/**
 * Porta completa de projeção canônica `requested`…`consumed`.
 * Nenhuma etapa é executada; nenhuma verdade de Job/Import é mutada.
 */
export type PipelineProjectionPort = {
  /** Constrói a projeção canônica completa (estrutura + progresso). */
  buildPipeline(need: ProductFlowNeed): Promise<PipelineProjectionView>

  /** Resolve a projeção atual (somente leitura estrutural). */
  resolvePipeline(need: ProductFlowNeed): Promise<PipelineProjectionView>

  /** Estágio corrente da projeção (sem avanço de estado). */
  resolveCurrentStage(need: ProductFlowNeed): Promise<PipelineStageView>

  /** Estágios marcados como concluídos na projeção (vazio sem execução). */
  resolveCompletedStages(need: ProductFlowNeed): Promise<PipelineStageView[]>

  /** Estágios pendentes na projeção. */
  resolvePendingStages(need: ProductFlowNeed): Promise<PipelineStageView[]>

  /** View agregada de projeção (PipelineProjectionView). */
  buildPipelineView(need: ProductFlowNeed): Promise<PipelineProjectionView>
}
