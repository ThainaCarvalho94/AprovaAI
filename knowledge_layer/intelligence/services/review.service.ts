/**
 * knowledge_layer/intelligence/services/review.service — ReviewService (SIG.REVIEW).
 *
 * PR-INT-06: facade fina de SignalsService.buildReviewSignals.
 * Consome exclusivamente KlInterpretationView.
 * Sem spaced repetition LE · sem Recommendation.
 */

import type { ReviewServicePort } from '../ports/review.port'
import type { SignalsServicePort } from '../ports/signals.port'
import type {
  KlInterpretationView,
  KlReviewView,
} from '../ports/public-types'

export type ReviewServiceDeps = {
  signals: SignalsServicePort
}

export function createReviewService(
  deps: ReviewServiceDeps,
): ReviewServicePort {
  return {
    async review(
      interpretation: KlInterpretationView,
    ): Promise<readonly KlReviewView[]> {
      return deps.signals.buildReviewSignals(interpretation)
    },
  }
}
