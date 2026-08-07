/**
 * knowledge_layer/intelligence/ports/recommendation.port — contrato Recommendation.
 *
 * Capability KL-06.2 / PR-INT-07. Consome exclusivamente KlSignalBundleView.
 * Sem SQL · sem Assembled Context · sem IA · sem Learning Engine.
 */

import type {
  KlRecommendationNeed,
  KlRecommendationView,
  KlSignalBundleView,
  KlSignalEvaluation,
} from './public-types'

/**
 * Recommendation Runtime — transforma sinais em recomendações estruturadas.
 * Pipeline: recommend → evaluateSignals → buildRecommendations → KlRecommendationView.
 */
export type RecommendationServicePort = {
  /**
   * Recomenda a partir de KlSignalBundleView (Intelligence signals).
   * Nunca interpreta Assembled Context.
   */
  recommend(need: KlRecommendationNeed): Promise<KlRecommendationView>

  /** Avalia o Signal Bundle de forma estrutural e determinística. */
  evaluateSignals(bundle: KlSignalBundleView): KlSignalEvaluation

  /** Constrói KlRecommendationView a partir da avaliação estrutural. */
  buildRecommendations(
    evaluation: KlSignalEvaluation,
    need: KlRecommendationNeed,
  ): KlRecommendationView
}
