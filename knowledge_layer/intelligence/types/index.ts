/**
 * knowledge_layer/intelligence/types — tipos do bounded context Intelligence (interno).
 *
 * Contratos de identidade / efêmeros estruturais (PR-INT-01 … PR-INT-11).
 * Sem vetores, sem rows físicas, sem Asset, sem SQL.
 * Applications NÃO importam este diretório (Boundary Freeze).
 */

export type {
  KlAssembledContextView,
} from '../ports/assembled-context.types'

export type {
  KlBuildGraphViewNeed,
  KlBuildSummaryNeed,
  KlConfidenceBand,
  KlConfidenceView,
  KlDerivedActivateNeed,
  KlDerivedKind,
  KlDerivedObsoleteNeed,
  KlDerivedRebuildNeed,
  KlEvidenceView,
  KlExtractedKnowledge,
  KlGraphView,
  KlGraphViewStatus,
  KlIntelligenceScope,
  KlInterpretationNeed,
  KlInterpretationView,
  KlInterpretedConcept,
  KlInterpretedReference,
  KlInterpretedRelation,
  KlNormalizedAssembledContext,
  KlPriorityView,
  KlRankingView,
  KlRecommendationItem,
  KlRecommendationNeed,
  KlRecommendationReason,
  KlRecommendationType,
  KlRecommendationView,
  KlReviewView,
  KlSignalBundleView,
  KlSignalEvaluation,
  KlSignalView,
  KlStructuralEvidence,
  KlSummaryStatus,
  KlSummaryView,
  KlWeaknessKind,
  KlWeaknessView,
} from '../ports/public-types'

export const KL_INTELLIGENCE_TYPES = {
  area: 'types',
  phase: 'PR-INT-11' as const,
  status: 'intelligence-runtime-complete' as const,
  exposesVectors: false as const,
  exposesIndexRows: false as const,
  exposesAsset: false as const,
  /** Assembled Context tipado internamente; não sobe à API pública. */
  exposesAssembledContext: false as const,
  organizational: true as const,
  interpretation: true as const,
  signalFamilies: true as const,
  signalFamiliesB: true as const,
  recommendation: true as const,
  derivedLifecycle: true as const,
} as const
