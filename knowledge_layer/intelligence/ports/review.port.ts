/**
 * knowledge_layer/intelligence/ports/review.port — contrato Review Signals (SIG.REVIEW).
 *
 * Consome exclusivamente KlInterpretationView.
 * Sem SQL, sem spaced repetition LE.
 */

import type { KlInterpretationView, KlReviewView } from './public-types'

export type ReviewServicePort = {
  /**
   * Emite Review Signals de reforço / revisão ancorada.
   * Wiring = PR-INT-06 (facade de SignalsService.buildReviewSignals).
   */
  review(
    interpretation: KlInterpretationView,
  ): Promise<readonly KlReviewView[]>
}
