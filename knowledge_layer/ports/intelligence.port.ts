/**
 * knowledge_layer/ports/intelligence.port — contrato público Intelligence (Interpret).
 *
 * PR-INT-09 — superfície thin. Implementação permanece no Intelligence Runtime.
 * PR-INT-10 — consolidação arquitetural; contrato inalterado.
 * PR-INT-11 — intelligence-runtime-complete; contrato inalterado.
 */

import type {
  KlInterpretationNeed,
  KlInterpretationView,
} from './public-types'

export type IntelligenceServicePort = {
  /** Interpreta Assembled Context → Interpretation View DTO. */
  interpret(need: KlInterpretationNeed): Promise<KlInterpretationView>
}
