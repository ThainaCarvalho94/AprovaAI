/**
 * knowledge_layer/intelligence/internal/recommendation-strategy.provider
 *
 * Contratos de estratégias futuras de Recommendation (PR-INT-07).
 * Nenhum provider baseado em IA. Sem Learning Engine · sem Mentor AI.
 *
 * A implementação estrutural padrão vive em RecommendationService;
 * este arquivo só reserva o ponto de extensão.
 */

import type {
  KlRecommendationItem,
  KlRecommendationNeed,
  KlSignalEvaluation,
} from '../ports/public-types'

/**
 * Contrato de estratégia estrutural de recommendation.
 * Extensão futura — sem LLM, sem prompts, sem síntese, sem pedagogia.
 */
export type RecommendationStrategyProvider = {
  readonly strategy_id: string
  readonly kind: 'structural'
  /** Hook opcional — default StructuralRecommendationStrategy é no-op. */
  buildRecommendations?(
    evaluation: KlSignalEvaluation,
    need: KlRecommendationNeed,
  ): readonly KlRecommendationItem[]
}

/**
 * Estratégia estrutural reservada — identidade apenas.
 * RecommendationService aplica a lógica determinística; este provider
 * documenta o contrato de extensão sem introduzir IA.
 */
export function createStructuralRecommendationStrategy(): RecommendationStrategyProvider {
  return {
    strategy_id: 'structural-recommendation',
    kind: 'structural',
  }
}
