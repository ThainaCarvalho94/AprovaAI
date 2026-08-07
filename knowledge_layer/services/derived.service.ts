/**
 * knowledge_layer/services/derived.service — DerivedIntelligenceService público (PR-INT-09).
 *
 * Thin adapter: expõe summary() / graph(). activate/obsolete/rebuild
 * permanecem internos ao Intelligence Runtime.
 * PR-INT-10 — consolidação arquitetural; comportamento inalterado.
 * PR-INT-11 — intelligence-runtime-complete; comportamento inalterado.
 */

import type { DerivedIntelligenceServicePort } from '../ports/derived.port'
import type {
  KlBuildGraphViewNeed,
  KlBuildSummaryNeed,
  KlGraphView,
  KlSummaryView,
} from '../ports/public-types'
import type { DerivedIntelligenceServicePort as RuntimeDerivedPort } from '../intelligence/ports/derived.port'

export type DerivedIntelligenceServiceDeps = {
  runtime: RuntimeDerivedPort
}

export function createDerivedIntelligenceService(
  deps: DerivedIntelligenceServiceDeps,
): DerivedIntelligenceServicePort {
  return {
    summary(need: KlBuildSummaryNeed): Promise<KlSummaryView> {
      return deps.runtime.buildSummary(need)
    },
    graph(need: KlBuildGraphViewNeed): Promise<KlGraphView> {
      return deps.runtime.buildGraphView(need)
    },
  }
}
