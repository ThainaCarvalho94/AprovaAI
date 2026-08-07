/**
 * knowledge_layer/intelligence/ports — contratos internos do Intelligence Runtime.
 *
 * PR-INT-01: skeleton desacoplado.
 * PR-INT-03: OrganizationalKnowledgeServicePort.
 * PR-INT-04: InterpretationServicePort + Assembled Context types.
 * PR-INT-05: SignalsServicePort + Signal Families A types.
 * PR-INT-06: Signal Families B types (Priority · Weakness · Review).
 * PR-INT-07: RecommendationServicePort + Recommendation Outcome types.
 * PR-INT-08: DerivedIntelligenceServicePort + Summary / Graph View types.
 * PR-INT-09: thin ports públicos em `@/knowledge_layer` (espelho seletivo).
 * PR-INT-10: consolidação arquitetural (sem mudança de contratos).
 * PR-INT-11: finalização — intelligence-runtime-complete (contratos inalterados).
 * Applications NÃO importam este diretório (Boundary Freeze).
 */

import type { ConfidenceServicePort } from './confidence.port'
import type { DerivedIntelligenceServicePort } from './derived.port'
import type { EvidenceServicePort } from './evidence.port'
import type { InterpretationServicePort } from './interpretation.port'
import type { OrganizationalKnowledgeServicePort } from './organizational.port'
import type { PriorityServicePort } from './priority.port'
import type { RankingServicePort } from './ranking.port'
import type { RecommendationServicePort } from './recommendation.port'
import type { ReviewServicePort } from './review.port'
import type { SignalsServicePort } from './signals.port'
import type { WeaknessServicePort } from './weakness.port'

export type { InterpretationServicePort } from './interpretation.port'
export type { IntelligenceServicePort } from './intelligence.port'
export type { OrganizationalKnowledgeServicePort } from './organizational.port'
export type { RecommendationServicePort } from './recommendation.port'
export type {
  DerivedIntelligenceServicePort,
  IntelligenceDerivedServicePort,
} from './derived.port'
export type { SignalsServicePort } from './signals.port'
export type { RankingServicePort } from './ranking.port'
export type { EvidenceServicePort } from './evidence.port'
export type { ConfidenceServicePort } from './confidence.port'
export type { PriorityServicePort } from './priority.port'
export type { WeaknessServicePort } from './weakness.port'
export type { ReviewServicePort } from './review.port'

export type {
  KlAssembledCanonicalHitRef,
  KlAssembledCitation,
  KlAssembledChunkRef,
  KlAssembledContextScope,
  KlAssembledContextView,
  KlAssembledDocumentGroup,
  KlAssembledVersionRef,
} from './assembled-context.types'

export type {
  KlConceptView,
  KlConfidenceView,
  KlCreateConceptInput,
  KlCreateRelationInput,
  KlCreateSubjectInput,
  KlBuildGraphViewNeed,
  KlBuildSummaryNeed,
  KlCreateTopicInput,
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
  KlObsoleteConceptInput,
  KlObsoleteTopicInput,
  KlOrganizationalCurrentView,
  KlOrganizationalEntityKind,
  KlOrganizationalRef,
  KlConfidenceBand,
  KlPriorityView,
  KlRankingView,
  KlRecommendationItem,
  KlRecommendationNeed,
  KlRecommendationReason,
  KlRecommendationType,
  KlRecommendationView,
  KlRelationEndpointType,
  KlRelationView,
  KlReviewView,
  KlSignalBundleView,
  KlSignalEvaluation,
  KlSignalView,
  KlStructuralEvidence,
  KlSubjectView,
  KlSummaryStatus,
  KlSummaryView,
  KlTopicView,
  KlUpdateConceptInput,
  KlUpdateRelationInput,
  KlUpdateSubjectInput,
  KlUpdateTopicInput,
  KlWeaknessKind,
  KlWeaknessView,
} from './public-types'

export { KL_INTELLIGENCE_CONTRACTS } from './public-types'

/** Bundle composto pela factory do Intelligence Runtime. */
export type IntelligenceRuntimeServices = {
  readonly organizational: OrganizationalKnowledgeServicePort
  readonly intelligence: InterpretationServicePort
  readonly recommendation: RecommendationServicePort
  /** Derived Intelligence Lifecycle — Summary · Graph View (PR-INT-08). */
  readonly derived: DerivedIntelligenceServicePort
  readonly signals: SignalsServicePort
  readonly ranking: RankingServicePort
  readonly evidence: EvidenceServicePort
  readonly confidence: ConfidenceServicePort
  readonly priority: PriorityServicePort
  readonly weakness: WeaknessServicePort
  readonly review: ReviewServicePort
}
