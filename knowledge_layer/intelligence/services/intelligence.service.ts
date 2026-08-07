/**
 * knowledge_layer/intelligence/services/intelligence.service — IntelligenceService.
 *
 * PR-INT-04: alias fino de InterpretationService (capability Interpret).
 * Mantém createIntelligenceService para o bundle do runtime.
 */

import type { AssembledContextPort } from '../internal/assembled-context.port'
import type { InterpretationStrategyProvider } from '../internal/interpretation-strategy.provider'
import type { InterpretationServicePort } from '../ports/interpretation.port'
import {
  createInterpretationService,
  type InterpretationServiceDeps,
} from './interpretation.service'

export type IntelligenceServiceDeps = InterpretationServiceDeps

export function createIntelligenceService(
  deps: {
    assembledContext: AssembledContextPort
    strategy?: InterpretationStrategyProvider
  },
): InterpretationServicePort {
  return createInterpretationService(deps)
}
