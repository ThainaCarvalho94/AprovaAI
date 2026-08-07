/**
 * knowledge_layer/ports/recommendation.port — contrato público Recommendation.
 *
 * PR-INT-09 — superfície thin. Implementação permanece no Intelligence Runtime.
 * PR-INT-10 — consolidação arquitetural; contrato inalterado.
 * PR-INT-11 — intelligence-runtime-complete; contrato inalterado.
 */

import type {
  KlRecommendationNeed,
  KlRecommendationView,
} from './public-types'

export type RecommendationServicePort = {
  /** Recomenda a partir de Signal Bundle → Recommendation View DTO. */
  recommend(need: KlRecommendationNeed): Promise<KlRecommendationView>
}
