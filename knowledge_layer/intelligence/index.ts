/**
 * knowledge_layer/intelligence — Bounded Context Intelligence Runtime.
 *
 * PR-INT-01: skeleton estrutural — ports, services, factory.
 * PR-INT-02: persistência física `kl_intelligence` (DDL/catálogo — fora deste
 *            pacote runtime; ownership em repositories/).
 * PR-INT-03: Organizational Knowledge Runtime (Subject/Topic/Concept/Relation).
 * PR-INT-04: Assembled Context Port & Interpretation Core.
 * PR-INT-05: Signal Families A (Evidence · Confidence · Ranking).
 * PR-INT-06: Signal Families B (Priority · Weakness · Review).
 * PR-INT-07: Recommendation Runtime (KlSignalBundleView → KlRecommendationView).
 * PR-INT-08: Derived Intelligence Lifecycle (Summary · Graph View).
 * PR-INT-09: Knowledge Services Extension (thin ports públicos).
 * PR-INT-10: Architecture Tests consolidation (AT-INT-00…09).
 * PR-INT-11: Final Cleanup & Docs Sync — intelligence-runtime-complete.
 *            Sem IA · sem LE · sem Mentor AI · sem capabilities novas.
 *
 * Applications NÃO importam este diretório (Boundary Freeze / AT-09).
 * Comunicação exclusivamente via Knowledge Services (`@/knowledge_layer`).
 * Superfície pública = thin ports (PR-INT-09) — este BC permanece interno
 * (`createIntelligenceRuntime` nunca no barrel `@/knowledge_layer`).
 *
 * Isolamento (G-INT-01 / G-INT-02 / G-INT-03):
 * - Este módulo NÃO importa core/, processing/, repositories/, search/,
 *   learning_engine, mentor.
 * - Foundation Runtime permanece congelada (AV-KL-01).
 * - Search Runtime permanece congelado (AV-SR-02 / search-runtime-complete).
 * - Docs KL-06.* neste diretório permanecem contratos canônicos.
 */

import { INTELLIGENCE_RUNTIME_META } from './runtime-meta'

/** Identidade do Intelligence Runtime — superfície interna do bounded context. */
export const KNOWLEDGE_INTELLIGENCE_RUNTIME = {
  ...INTELLIGENCE_RUNTIME_META,
  foundation: 'foundation-runtime-complete' as const,
  search: 'search-runtime-complete' as const,
  sprint: 3 as const,
  pr: 'PR-INT-11' as const,
} as const

export type KnowledgeIntelligenceRuntime = typeof KNOWLEDGE_INTELLIGENCE_RUNTIME

/** Alias alinhado à convenção SEARCH_RUNTIME / arquitetura KL-INT-01 §8.2. */
export const INTELLIGENCE_RUNTIME = KNOWLEDGE_INTELLIGENCE_RUNTIME

export { INTELLIGENCE_RUNTIME_META } from './runtime-meta'
export type { IntelligenceRuntimeMeta } from './runtime-meta'

export { createIntelligenceRuntime } from './factories'
export type { IntelligenceRuntimeDeps } from './factories/create-intelligence-runtime'
export { KL_INTELLIGENCE_FACTORIES } from './factories'

export {
  createConfidenceService,
  createDerivedIntelligenceService,
  createEvidenceService,
  createIntelligenceDerivedService,
  createIntelligenceService,
  createInterpretationService,
  createOrganizationalKnowledgeService,
  createPriorityService,
  createRankingService,
  createRecommendationService,
  createReviewService,
  createSignalsService,
  createWeaknessService,
  KlIntelligenceError,
  KL_INTELLIGENCE_SERVICES,
  notWired,
} from './services'
export type {
  ConfidenceServiceDeps,
  DerivedIntelligenceServiceDeps,
  EvidenceServiceDeps,
  IntelligenceServiceDeps,
  InterpretationServiceDeps,
  KlIntelligenceErrorCode,
  OrganizationalKnowledgeServiceDeps,
  PriorityServiceDeps,
  RankingServiceDeps,
  RecommendationServiceDeps,
  ReviewServiceDeps,
  SignalsServiceDeps,
  WeaknessServiceDeps,
} from './services'

export type {
  ConfidenceServicePort,
  DerivedIntelligenceServicePort,
  EvidenceServicePort,
  IntelligenceDerivedServicePort,
  IntelligenceRuntimeServices,
  IntelligenceServicePort,
  InterpretationServicePort,
  KlAssembledContextView,
  KlBuildGraphViewNeed,
  KlBuildSummaryNeed,
  KlConceptView,
  KlConfidenceBand,
  KlConfidenceView,
  KlCreateConceptInput,
  KlCreateRelationInput,
  KlCreateSubjectInput,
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
  KlPriorityView,
  KlRankingView,
  KlRecommendationItem,
  KlRecommendationNeed,
  KlRecommendationReason,
  KlRecommendationType,
  KlRecommendationView,
  KlRelationEndpointType,
  KlSignalEvaluation,
  KlRelationView,
  KlReviewView,
  KlSignalBundleView,
  KlSignalView,
  KlStructuralEvidence,
  KlSummaryStatus,
  KlSummaryView,
  KlWeaknessKind,
  KlSubjectView,
  KlTopicView,
  KlUpdateConceptInput,
  KlUpdateRelationInput,
  KlUpdateSubjectInput,
  KlUpdateTopicInput,
  KlWeaknessView,
  OrganizationalKnowledgeServicePort,
  PriorityServicePort,
  RankingServicePort,
  RecommendationServicePort,
  ReviewServicePort,
  SignalsServicePort,
  WeaknessServicePort,
} from './ports'

export { KL_INTELLIGENCE_CONTRACTS } from './ports'

export { KL_INTELLIGENCE_TYPES } from './types'
export {
  createEmptyAssembledContext,
  createInMemoryAssembledContextPort,
  createInMemoryDerivedRepository,
  createInMemoryOrganizationalRepository,
  createStructuralDerivedStrategy,
  createStructuralInterpretationStrategy,
  createStructuralRecommendationStrategy,
  createStructuralSignalStrategy,
  KL_INTELLIGENCE_INTERNAL,
} from './internal'
export type {
  AssembledContextPort,
  DerivedRepositoryPort,
  DerivedStrategyProvider,
  InterpretationStrategyProvider,
  OrganizationalReadPort,
  OrganizationalRepositoryPort,
  OrganizationalWritePort,
  RecommendationStrategyProvider,
  SignalStrategyProvider,
} from './internal'
