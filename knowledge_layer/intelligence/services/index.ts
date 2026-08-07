/**
 * knowledge_layer/intelligence/services — services do Intelligence Runtime.
 *
 * PR-INT-01: contratos skeleton.
 * PR-INT-03: OrganizationalKnowledgeService wired.
 * PR-INT-04: InterpretationService wired (Assembled Context only).
 * PR-INT-05: SignalsService + Evidence/Confidence/Ranking wired.
 * PR-INT-06: Priority/Weakness/Review wired (facades de SignalsService).
 * PR-INT-07: RecommendationService wired (KlSignalBundleView only).
 * PR-INT-08: DerivedIntelligenceService wired (Summary · Graph View).
 * PR-INT-09: thin adapters públicos via Knowledge Services.
 * PR-INT-10: consolidação arquitetural (sem mudança funcional).
 * PR-INT-11: finalização — intelligence-runtime-complete (sem mudança funcional).
 * Applications NÃO importam este diretório (Boundary Freeze).
 */

export {
  assembledContextRequired,
  assetEndpointForbidden,
  derivedInvalidState,
  derivedNotFound,
  invalidAssembledContext,
  invalidInterpretation,
  invalidSignalBundle,
  KlIntelligenceError,
  masteryForbidden,
  notWired,
  orgInvalidInput,
  orgInvalidState,
  orgNotFound,
  ownershipViolation,
  scopeMismatch,
} from './errors'
export type { KlIntelligenceErrorCode } from './errors'

export { createOrganizationalKnowledgeService } from './organizational-knowledge.service'
export type { OrganizationalKnowledgeServiceDeps } from './organizational-knowledge.service'
export { createInterpretationService } from './interpretation.service'
export type { InterpretationServiceDeps } from './interpretation.service'
export { createIntelligenceService } from './intelligence.service'
export type { IntelligenceServiceDeps } from './intelligence.service'
export { createRecommendationService } from './recommendation.service'
export type { RecommendationServiceDeps } from './recommendation.service'
export {
  createDerivedIntelligenceService,
  createIntelligenceDerivedService,
} from './derived-intelligence.service'
export type { DerivedIntelligenceServiceDeps } from './derived-intelligence.service'
export { createSignalsService } from './signals.service'
export type { SignalsServiceDeps } from './signals.service'
export { createRankingService } from './ranking.service'
export type { RankingServiceDeps } from './ranking.service'
export { createEvidenceService } from './evidence.service'
export type { EvidenceServiceDeps } from './evidence.service'
export { createConfidenceService } from './confidence.service'
export type { ConfidenceServiceDeps } from './confidence.service'
export { createPriorityService } from './priority.service'
export type { PriorityServiceDeps } from './priority.service'
export { createWeaknessService } from './weakness.service'
export type { WeaknessServiceDeps } from './weakness.service'
export { createReviewService } from './review.service'
export type { ReviewServiceDeps } from './review.service'

export const KL_INTELLIGENCE_SERVICES = {
  area: 'services',
  phase: 'PR-INT-11' as const,
  status: 'intelligence-runtime-complete' as const,
  wired: true as const,
  organizationalRuntime: true as const,
  /** Interpretation Core (PR-INT-04). */
  intelligenceRuntime: true as const,
  /** Recommendation Runtime (PR-INT-07). */
  recommendationRuntime: true as const,
  /** Signal Families A (PR-INT-05). */
  signalFamiliesRuntime: true as const,
  /** Signal Families B (PR-INT-06). */
  signalFamiliesBRuntime: true as const,
  /** Derived Intelligence Lifecycle (PR-INT-08). */
  derivedLifecycleRuntime: true as const,
  exposesAggregates: false as const,
  exposesRepositories: false as const,
  exposesAsset: false as const,
} as const
