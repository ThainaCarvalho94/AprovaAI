/**
 * knowledge_layer/intelligence/services/priority.service — PriorityService (SIG.PRIORITY).
 *
 * PR-INT-06: facade fina de SignalsService.buildPrioritySignals.
 * Consome exclusivamente KlInterpretationView.
 * Sem cronograma LE · sem spaced repetition · sem Recommendation.
 */

import type { PriorityServicePort } from '../ports/priority.port'
import type { SignalsServicePort } from '../ports/signals.port'
import type {
  KlInterpretationView,
  KlPriorityView,
} from '../ports/public-types'

export type PriorityServiceDeps = {
  signals: SignalsServicePort
}

export function createPriorityService(
  deps: PriorityServiceDeps,
): PriorityServicePort {
  return {
    async prioritize(
      interpretation: KlInterpretationView,
    ): Promise<readonly KlPriorityView[]> {
      return deps.signals.buildPrioritySignals(interpretation)
    },
  }
}
