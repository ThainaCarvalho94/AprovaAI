/**
 * ProductFlowServicePort — fachada de composição (PR-USER-02/03).
 *
 * Orquestra validação de contratos. Não executa pipeline.
 * Consome apenas portas públicas injetadas (KS + LE).
 */

import type {
  LearningRefreshNeed,
  PipelineStateView,
  PipelineStatusView,
  ProductFlowMetadata,
  ProductFlowNeed,
} from './public-types'

export type ProductFlowServicePort = {
  /** Metadata de composição (projeção E2E). */
  getMetadata(): ProductFlowMetadata

  /** Status estrutural — pipeline-projection-runtime (PR-USER-03). */
  getStatus(): PipelineStatusView

  /**
   * Valida contratos da cadeia Import→…→Consumers.
   * Não dispara Acquisition, Publish, Search, Intelligence, LE ou UI.
   */
  validatePipeline(need: ProductFlowNeed): Promise<PipelineStateView>

  /**
   * Valida contrato de Learning Refresh (sem fulfill* / sem refresh real).
   */
  validateLearningRefresh(
    need: LearningRefreshNeed,
  ): Promise<PipelineStatusView>
}
