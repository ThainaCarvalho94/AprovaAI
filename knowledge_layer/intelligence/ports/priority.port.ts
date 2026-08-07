/**
 * knowledge_layer/intelligence/ports/priority.port — contrato Study Priority (SIG.PRIORITY).
 *
 * Consome exclusivamente KlInterpretationView.
 * Sem SQL, sem cronograma LE, sem spaced repetition.
 */

import type { KlInterpretationView, KlPriorityView } from './public-types'

export type PriorityServicePort = {
  /**
   * Emite Priority Signals do conhecimento no Scope.
   * Wiring = PR-INT-06 (facade de SignalsService.buildPrioritySignals).
   */
  prioritize(
    interpretation: KlInterpretationView,
  ): Promise<readonly KlPriorityView[]>
}
