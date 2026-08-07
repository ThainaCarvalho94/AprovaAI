/**
 * knowledge_layer/intelligence/services/confidence.service — ConfidenceService (SIG.CONFIDENCE).
 *
 * PR-INT-05: facade fina de SignalsService.buildConfidenceSignals.
 * Consome exclusivamente KlInterpretationView. Sem IA, sem estado do aluno.
 */

import type { ConfidenceServicePort } from '../ports/confidence.port'
import type { SignalsServicePort } from '../ports/signals.port'
import type {
  KlConfidenceView,
  KlInterpretationView,
} from '../ports/public-types'

export type ConfidenceServiceDeps = {
  signals: SignalsServicePort
}

export function createConfidenceService(
  deps: ConfidenceServiceDeps,
): ConfidenceServicePort {
  return {
    async assess(
      interpretation: KlInterpretationView,
    ): Promise<readonly KlConfidenceView[]> {
      return deps.signals.buildConfidenceSignals(interpretation)
    },
  }
}
