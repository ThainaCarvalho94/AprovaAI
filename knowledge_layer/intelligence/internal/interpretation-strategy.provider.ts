/**
 * knowledge_layer/intelligence/internal/interpretation-strategy.provider
 *
 * Contratos de estratégias futuras de interpretação (PR-INT-04).
 * Nenhum provider baseado em IA. Sem Signals / Recommendation / Ranking.
 *
 * A implementação estrutural padrão vive em InterpretationService;
 * este arquivo só reserva o ponto de extensão.
 */

import type { KlAssembledContextView } from '../ports/assembled-context.types'
import type {
  KlExtractedKnowledge,
  KlNormalizedAssembledContext,
} from '../ports/public-types'

/**
 * Contrato de estratégia de interpretação estrutural.
 * Extensão futura — sem LLM, sem prompts, sem síntese.
 */
export type InterpretationStrategyProvider = {
  readonly strategy_id: string
  readonly kind: 'structural'
  /** Hooks opcionais — default StructuralInterpretationStrategy é no-op. */
  normalize?(context: KlAssembledContextView): KlNormalizedAssembledContext
  extractKnowledge?(
    normalized: KlNormalizedAssembledContext,
  ): KlExtractedKnowledge
}

/**
 * Estratégia estrutural reservada — identidade apenas.
 * InterpretationService aplica a lógica determinística; este provider
 * documenta o contrato de extensão sem introduzir IA.
 */
export function createStructuralInterpretationStrategy(): InterpretationStrategyProvider {
  return {
    strategy_id: 'structural',
    kind: 'structural',
  }
}
