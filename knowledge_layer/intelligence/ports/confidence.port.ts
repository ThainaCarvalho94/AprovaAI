/**
 * knowledge_layer/intelligence/ports/confidence.port — contrato Knowledge Confidence (SIG.CONFIDENCE).
 *
 * Consome exclusivamente KlInterpretationView.
 * Sem SQL, sem IA, sem estado do aluno.
 */

import type { KlConfidenceView, KlInterpretationView } from './public-types'

export type ConfidenceServicePort = {
  /**
   * Emite Confidence Signals de grounding / cobertura.
   * Wiring = PR-INT-05 (facade de SignalsService.buildConfidenceSignals).
   */
  assess(
    interpretation: KlInterpretationView,
  ): Promise<readonly KlConfidenceView[]>
}
