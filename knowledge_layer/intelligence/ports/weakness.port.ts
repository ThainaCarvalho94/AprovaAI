/**
 * knowledge_layer/intelligence/ports/weakness.port — contrato Weakness Detection (SIG.WEAKNESS).
 *
 * Consome exclusivamente KlInterpretationView.
 * Sem SQL, sem mastery LE, sem estado do aluno.
 */

import type { KlInterpretationView, KlWeaknessView } from './public-types'

export type WeaknessServicePort = {
  /**
   * Emite Weakness Signals (lacunas no conhecimento organizado).
   * Wiring = PR-INT-06 (facade de SignalsService.buildWeaknessSignals).
   */
  detect(
    interpretation: KlInterpretationView,
  ): Promise<readonly KlWeaknessView[]>
}
