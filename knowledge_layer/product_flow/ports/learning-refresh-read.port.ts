/**
 * LearningRefreshReadPort — leitura estrutural do Learning Refresh (PR-USER-05).
 *
 * Subconjunto read-only de LearningRefreshOrchestrationPort.
 * Sem escrita. Sem store. Sem execução.
 */

import type {
  LearningRefreshNeed,
  LearningRefreshView,
  RefreshTargetId,
  RefreshTargetView,
} from './public-types'

export type LearningRefreshReadPort = {
  resolveRefresh(need: LearningRefreshNeed): Promise<LearningRefreshView>
  resolveTargets(need: LearningRefreshNeed): Promise<RefreshTargetView[]>
  resolveRefreshOrder(need: LearningRefreshNeed): Promise<RefreshTargetId[]>
}
