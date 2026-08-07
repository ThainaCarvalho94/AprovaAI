/**
 * knowledge_layer/intelligence/internal/signal-strategy.provider
 *
 * Contratos de estratégias futuras de Signal Families (PR-INT-05 / PR-INT-06).
 * Nenhum provider baseado em IA. Sem Recommendation.
 *
 * A implementação estrutural padrão vive em SignalsService;
 * este arquivo só reserva o ponto de extensão.
 */

import type {
  KlConfidenceView,
  KlEvidenceView,
  KlInterpretationView,
  KlPriorityView,
  KlRankingView,
  KlReviewView,
  KlWeaknessView,
} from '../ports/public-types'

/**
 * Contrato de estratégia estrutural de sinais.
 * Extensão futura — sem LLM, sem prompts, sem síntese, sem pedagogia.
 */
export type SignalStrategyProvider = {
  readonly strategy_id: string
  readonly kind: 'structural'
  /** Hooks opcionais — default StructuralSignalStrategy é no-op. */
  buildEvidenceSignals?(
    interpretation: KlInterpretationView,
  ): readonly KlEvidenceView[]
  buildConfidenceSignals?(
    interpretation: KlInterpretationView,
  ): readonly KlConfidenceView[]
  buildRankingSignals?(
    interpretation: KlInterpretationView,
  ): readonly KlRankingView[]
  buildPrioritySignals?(
    interpretation: KlInterpretationView,
  ): readonly KlPriorityView[]
  buildWeaknessSignals?(
    interpretation: KlInterpretationView,
  ): readonly KlWeaknessView[]
  buildReviewSignals?(
    interpretation: KlInterpretationView,
  ): readonly KlReviewView[]
}

/**
 * Estratégia estrutural reservada — identidade apenas.
 * SignalsService aplica a lógica determinística; este provider
 * documenta o contrato de extensão sem introduzir IA.
 */
export function createStructuralSignalStrategy(): SignalStrategyProvider {
  return {
    strategy_id: 'structural-signals',
    kind: 'structural',
  }
}
