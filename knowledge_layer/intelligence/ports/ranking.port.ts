/**
 * knowledge_layer/intelligence/ports/ranking.port — contrato Knowledge Ranking (SIG.RANKING).
 *
 * Consome exclusivamente KlInterpretationView.
 * Sem SQL, sem ranking algoritmo, sem Search score, sem Study Priority.
 */

import type { KlInterpretationView, KlRankingView } from './public-types'

export type RankingServicePort = {
  /**
   * Emite Ranking Signals de ordenação estrutural do conhecimento.
   * Wiring = PR-INT-05 (facade de SignalsService.buildRankingSignals).
   */
  rank(interpretation: KlInterpretationView): Promise<readonly KlRankingView[]>
}
