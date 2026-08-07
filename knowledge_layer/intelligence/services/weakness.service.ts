/**
 * knowledge_layer/intelligence/services/weakness.service — WeaknessService (SIG.WEAKNESS).
 *
 * PR-INT-06: facade fina de SignalsService.buildWeaknessSignals.
 * Consome exclusivamente KlInterpretationView.
 * Sem mastery LE · sem diagnóstico de aluno · sem Recommendation.
 */

import type { WeaknessServicePort } from '../ports/weakness.port'
import type { SignalsServicePort } from '../ports/signals.port'
import type {
  KlInterpretationView,
  KlWeaknessView,
} from '../ports/public-types'

export type WeaknessServiceDeps = {
  signals: SignalsServicePort
}

export function createWeaknessService(
  deps: WeaknessServiceDeps,
): WeaknessServicePort {
  return {
    async detect(
      interpretation: KlInterpretationView,
    ): Promise<readonly KlWeaknessView[]> {
      return deps.signals.buildWeaknessSignals(interpretation)
    },
  }
}
