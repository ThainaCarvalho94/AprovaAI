/**
 * LearningRefreshPort — contrato de refresh pedagógico (PR-USER-02; reuso PR-USER-05/06).
 *
 * Conhece apenas a porta pública `@/learning_engine` (injetada).
 * Sem fulfill*, sem snapshot mutável, sem Event Bus.
 * Orquestração estrutural: LearningRefreshOrchestrationPort.
 * Consumer Refresh: ConsumerRefreshPort (reuso deste port).
 */

import type {
  LearningRefreshNeed,
  PipelineStatusView,
} from './public-types'

export type LearningRefreshPort = {
  /**
   * Valida que o contrato de refresh aponta para LE público.
   * Não executa refresh.
   */
  validateRefreshContract(
    need: LearningRefreshNeed,
  ): Promise<PipelineStatusView>
}
