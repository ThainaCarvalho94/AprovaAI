/**
 * consumer_integration — Bounded Context Consumer Integration.
 *
 * PR-CI-02: integração estrutural com Knowledge Services (adapter thin).
 * PR-CI-03: Learning Engine orquestra este runtime via createLearningEngine().
 * PR-CI-04: DashboardConsumer funcional.
 * PR-CI-05: StudySessionConsumer funcional; Guided Study = capability da Session.
 * PR-CI-06: CoachConsumer funcional.
 * PR-CI-07: ReviewConsumer funcional.
 * PR-CI-08: PracticeConsumer funcional.
 * PR-CI-09: MentorConsumer funcional.
 * PR-CI-10: Architecture Tests & Consolidation (`architecture-tests-ci`).
 * PR-CI-11: Final Cleanup & Docs Sync (`consumer-integration-complete`).
 *
 * Dependency Direction (obrigatória):
 *   Consumers → Learning Engine → Consumer Integration → Knowledge Services
 *     → Intelligence → Search → Foundation
 *
 * Este módulo importa apenas:
 *   - `@/knowledge_layer` (barrel público — única porta KL)
 *
 * Este módulo NÃO importa:
 *   - `@/knowledge_layer/search|intelligence|…` (runtimes internos)
 *   - `@/learning_engine` (LE → CI; nunca CI → LE)
 *   - mentor internals
 *
 * Applications de produto NÃO usam este módulo como atalho para KL.
 * Product Consumers permanecem via `@/learning_engine`.
 */

import { CONSUMER_INTEGRATION_RUNTIME_META } from './runtime-meta'

/** Identidade do Consumer Integration Runtime — superfície do bounded context. */
export const CONSUMER_INTEGRATION_RUNTIME = {
  ...CONSUMER_INTEGRATION_RUNTIME_META,
  sprint: 4 as const,
  pr: 'PR-CI-11' as const,
} as const

export type ConsumerIntegrationRuntime = typeof CONSUMER_INTEGRATION_RUNTIME

export { CONSUMER_INTEGRATION_RUNTIME_META } from './runtime-meta'
export type { ConsumerIntegrationRuntimeMeta } from './runtime-meta'

export { createConsumerIntegrationRuntime } from './factories'
export type { ConsumerIntegrationRuntimeDeps } from './factories/create-consumer-integration-runtime'
export { CI_FACTORIES } from './factories'

export {
  createCoachConsumer,
  createDashboardConsumer,
  createGuidedStudyConsumer,
  createMentorConsumer,
  createPracticeConsumer,
  createReviewConsumer,
  createStudySessionConsumer,
  ConsumerIntegrationError,
  CI_SERVICES,
  notWired,
} from './services'
export type { ConsumerIntegrationErrorCode } from './services'

export type {
  CoachCapability,
  CoachConfidenceDto,
  CoachConsumerPort,
  CoachConsumerView,
  CoachEvidenceDto,
  CoachGraphDto,
  CoachNeed,
  CoachPriorityDto,
  CoachRecommendationDto,
  CoachRuntimeStatusDto,
  CoachSummaryDto,
  CoachView,
  CoachWeaknessDto,
  ConsumerIntegrationRuntimeServices,
  ConsumerKnowledgeDeps,
  ConsumerRuntimePort,
  ConsumerScope,
  DashboardCapability,
  DashboardConsumerNeed,
  DashboardConsumerPort,
  DashboardConsumerView,
  DashboardIndicatorsDto,
  DashboardMissionDto,
  DashboardPendingReviewDto,
  DashboardPriorityDto,
  DashboardProgressDto,
  DashboardRecommendationDto,
  DashboardRuntimeStatusDto,
  DashboardSummaryDto,
  GuidedStudyConsumerPort,
  GuidedStudyConsumerView,
  GuidedStudyNeed,
  KnowledgeServicesPort,
  MentorAssembledContextDto,
  MentorCapability,
  MentorConfidenceDto,
  MentorConsumerPort,
  MentorConsumerView,
  MentorEvidenceDto,
  MentorGraphDto,
  MentorNeed,
  MentorPriorityDto,
  MentorRecommendationDto,
  MentorReviewDto,
  MentorRuntimeStatusDto,
  MentorSummaryDto,
  MentorView,
  MentorWeaknessDto,
  PracticeCapability,
  PracticeConsumerPort,
  PracticeConsumerView,
  PracticeEvidenceDto,
  PracticeNeed,
  PracticePriorityDto,
  PracticeRecommendationDto,
  PracticeRuntimeStatusDto,
  PracticeSummaryDto,
  PracticeView,
  PracticeWeaknessDto,
  ReviewCapability,
  ReviewConfidenceDto,
  ReviewConsumerPort,
  ReviewConsumerView,
  ReviewEvidenceDto,
  ReviewGuidanceDto,
  ReviewNeed,
  ReviewRecommendationDto,
  ReviewRuntimeStatusDto,
  ReviewSummaryDto,
  ReviewView,
  StudySessionAssembledContextDto,
  StudySessionCapability,
  StudySessionConsumerPort,
  StudySessionConsumerView,
  StudySessionEvidenceDto,
  StudySessionGraphDto,
  StudySessionMissionDto,
  StudySessionNeed,
  StudySessionRecommendationDto,
  StudySessionReviewDto,
  StudySessionRuntimeStatusDto,
  StudySessionSummaryDto,
  StudySessionView,
} from './ports'

export { CI_CONTRACTS } from './ports'

export { CI_TYPES } from './types'
export { CI_INTERNAL, createKnowledgeServicesAdapter } from './internal'
export type { KnowledgeServicesAdapterDeps } from './internal'
