/**
 * knowledge_layer/services/intelligence.service — IntelligenceService público (PR-INT-09).
 *
 * Thin adapter: orquestra Intelligence Runtime. Sem regras de domínio.
 * Repositórios / providers / strategies nunca aparecem nesta superfície.
 * PR-INT-10 — consolidação arquitetural; comportamento inalterado.
 * PR-INT-11 — intelligence-runtime-complete; comportamento inalterado.
 */

import type { IntelligenceServicePort } from '../ports/intelligence.port'
import type {
  KlInterpretationNeed,
  KlInterpretationView,
} from '../ports/public-types'
import type { IntelligenceServicePort as RuntimeIntelligencePort } from '../intelligence/ports/intelligence.port'

export type IntelligenceServiceDeps = {
  runtime: RuntimeIntelligencePort
}

export function createIntelligenceService(
  deps: IntelligenceServiceDeps,
): IntelligenceServicePort {
  return {
    interpret(need: KlInterpretationNeed): Promise<KlInterpretationView> {
      return deps.runtime.interpret(need)
    },
  }
}
