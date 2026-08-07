/**
 * PipelineCoordinatorPort — coordenação estrutural da cadeia (PR-USER-02).
 *
 * Não executa etapas. Não chama runtimes internos.
 */

import type {
  PipelineStateView,
  PipelineStatusView,
  ProductFlowNeed,
} from './public-types'

export type PipelineCoordinatorPort = {
  getStatus(): PipelineStatusView

  /**
   * Coordena validação de ordem e portas da cadeia canônica.
   * Retorna PipelineStateView com executable: false em todos os steps.
   */
  coordinate(need: ProductFlowNeed): Promise<PipelineStateView>
}
