/**
 * LearningRefreshOrchestrationPort — orquestração estrutural de Learning Refresh (PR-USER-05).
 *
 * Cadeia: RecommendationsReady → LearningRefreshRequested → Learning Engine → consumers.
 * Sem execução de refresh. Sem Event Bus. Sem fulfill*.
 */

import type {
  LearningRefreshNeed,
  LearningRefreshView,
  RefreshFlowView,
  RefreshTargetId,
  RefreshTargetView,
} from './public-types'

/**
 * Porta completa de orquestração estrutural do Learning Refresh.
 * Nenhuma etapa é executada; nenhum consumer acessa KS.
 */
export type LearningRefreshOrchestrationPort = {
  /** Constrói a cadeia estrutural de refresh (fluxo). */
  buildRefreshFlow(need: LearningRefreshNeed): Promise<RefreshFlowView>

  /** Resolve a view canônica de Learning Refresh. */
  resolveRefresh(need: LearningRefreshNeed): Promise<LearningRefreshView>

  /** Resolve targets estruturais (LE + consumers via LE). */
  resolveTargets(need: LearningRefreshNeed): Promise<RefreshTargetView[]>

  /** Resolve a ordem canônica de refresh. */
  resolveRefreshOrder(need: LearningRefreshNeed): Promise<RefreshTargetId[]>

  /** View agregada de Learning Refresh (LearningRefreshView). */
  buildRefreshView(need: LearningRefreshNeed): Promise<LearningRefreshView>
}
