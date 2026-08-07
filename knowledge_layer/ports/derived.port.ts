/**
 * knowledge_layer/ports/derived.port — contrato público Derived Intelligence.
 *
 * PR-INT-09 — superfície thin (summary / graph).
 * Lifecycle activate/obsolete/rebuild permanece interno ao Intelligence Runtime.
 * PR-INT-10 — consolidação arquitetural; contrato inalterado.
 * PR-INT-11 — intelligence-runtime-complete; contrato inalterado.
 */

import type {
  KlBuildGraphViewNeed,
  KlBuildSummaryNeed,
  KlGraphView,
  KlSummaryView,
} from './public-types'

export type DerivedIntelligenceServicePort = {
  /** Constrói Summary derivado a partir de Interpretation (+ Recommendation opcional). */
  summary(need: KlBuildSummaryNeed): Promise<KlSummaryView>

  /** Constrói Graph View derivado a partir de Interpretation (+ Recommendation opcional). */
  graph(need: KlBuildGraphViewNeed): Promise<KlGraphView>
}
