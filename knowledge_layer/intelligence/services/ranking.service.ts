/**
 * knowledge_layer/intelligence/services/ranking.service — RankingService (SIG.RANKING).
 *
 * PR-INT-05: facade fina de SignalsService.buildRankingSignals.
 * Consome exclusivamente KlInterpretationView.
 * Sem ranking algoritmo, sem Search score, sem Study Priority.
 */

import type { RankingServicePort } from '../ports/ranking.port'
import type { SignalsServicePort } from '../ports/signals.port'
import type {
  KlInterpretationView,
  KlRankingView,
} from '../ports/public-types'

export type RankingServiceDeps = {
  signals: SignalsServicePort
}

export function createRankingService(
  deps: RankingServiceDeps,
): RankingServicePort {
  return {
    async rank(
      interpretation: KlInterpretationView,
    ): Promise<readonly KlRankingView[]> {
      return deps.signals.buildRankingSignals(interpretation)
    },
  }
}
