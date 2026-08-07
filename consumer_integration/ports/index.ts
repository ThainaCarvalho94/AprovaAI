/**
 * consumer_integration/ports — contratos públicos do Consumer Integration.
 *
 * PR-CI-02: ports de consumers + port de consumo Knowledge Services
 * (alias do contrato público `@/knowledge_layer`). Sem implementação.
 * PR-CI-03: ConsumerRuntimePort — superfície orquestrada pelo Learning Engine.
 * PR-CI-05: Study Session + Guided Study (capability) tipados.
 * PR-CI-06: Coach tipado e funcional.
 * PR-CI-07: Review tipado e funcional.
 * PR-CI-08: Practice tipado e funcional.
 * PR-CI-09: Mentor tipado e funcional.
 * Applications NÃO importam este diretório diretamente —
 * superfície oficial = `@/consumer_integration` (barrel).
 */

import type { ConsumerRuntimePort } from './consumer-runtime.port'

export type { DashboardConsumerPort } from './dashboard-consumer.port'
export type { StudySessionConsumerPort } from './study-session-consumer.port'
export type { GuidedStudyConsumerPort } from './guided-study-consumer.port'
export type { CoachConsumerPort } from './coach-consumer.port'
export type { ReviewConsumerPort } from './review-consumer.port'
export type { PracticeConsumerPort } from './practice-consumer.port'
export type { MentorConsumerPort } from './mentor-consumer.port'
export type { ConsumerRuntimePort } from './consumer-runtime.port'
export type {
  ConsumerKnowledgeDeps,
  KnowledgeServicesPort,
} from './knowledge-services.port'

export type {
  CoachCapability,
  CoachConfidenceDto,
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
  ConsumerScope,
  DashboardCapability,
  DashboardConsumerNeed,
  DashboardConsumerView,
  DashboardIndicatorsDto,
  DashboardMissionDto,
  DashboardPendingReviewDto,
  DashboardPriorityDto,
  DashboardProgressDto,
  DashboardRecommendationDto,
  DashboardRuntimeStatusDto,
  DashboardSummaryDto,
  GuidedStudyConsumerView,
  GuidedStudyNeed,
  MentorAssembledContextDto,
  MentorCapability,
  MentorConfidenceDto,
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
} from './public-types'

/** Bundle tipado composto pela factory (composição-only). */
export type ConsumerIntegrationRuntimeServices = ConsumerRuntimePort

export const CI_CONTRACTS = {
  area: 'ports',
  phase: 'PR-CI-11' as const,
  status: 'consumer-integration-complete' as const,
  exposesVectors: false as const,
  exposesIndexRows: false as const,
  exposesAsset: false as const,
  exposesAggregates: false as const,
  exposesLearningEngine: false as const,
  /** Não reexporta KS como segunda porta — apenas consome via adapter. */
  exposesKnowledgeServices: false as const,
  exposesSearch: false as const,
  exposesIntelligence: false as const,
  exposesFoundation: false as const,
  consumesKnowledgeServices: true as const,
  /** Learning Engine orquestra este runtime; CI não importa LE. */
  wiredToLearningEngine: true as const,
} as const
