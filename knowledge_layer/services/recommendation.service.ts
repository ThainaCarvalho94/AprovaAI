/**
 * knowledge_layer/services/recommendation.service — RecommendationService público (PR-INT-09).
 *
 * Thin adapter: expõe apenas recommend(). evaluateSignals/buildRecommendations
 * permanecem encapsulados no Intelligence Runtime.
 * PR-INT-10 — consolidação arquitetural; comportamento inalterado.
 * PR-INT-11 — intelligence-runtime-complete; comportamento inalterado.
 */

import type { RecommendationServicePort } from '../ports/recommendation.port'
import type {
  KlRecommendationNeed,
  KlRecommendationView,
} from '../ports/public-types'
import type { RecommendationServicePort as RuntimeRecommendationPort } from '../intelligence/ports/recommendation.port'

export type RecommendationServiceDeps = {
  runtime: RuntimeRecommendationPort
}

export function createRecommendationService(
  deps: RecommendationServiceDeps,
): RecommendationServicePort {
  return {
    recommend(need: KlRecommendationNeed): Promise<KlRecommendationView> {
      return deps.runtime.recommend(need)
    },
  }
}
