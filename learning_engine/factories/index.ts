/**
 * learning_engine/factories — composição-only do Learning Engine Runtime.
 *
 * PR-CI-03: createLearningEngine() injeta Consumer Integration Runtime.
 * PR-CI-04: fulfillDashboard orquestra DashboardConsumer.
 * PR-CI-05: fulfillStudySession orquestra StudySessionConsumer.
 * PR-CI-06: fulfillCoach orquestra CoachConsumer.
 * PR-CI-07: fulfillReview orquestra ReviewConsumer.
 * PR-CI-08: fulfillPractice orquestra PracticeConsumer.
 * PR-CI-09: fulfillMentor orquestra MentorConsumer.
 * Applications usam `@/learning_engine` (barrel).
 */

export {
  createLearningEngine,
} from './create-learning-engine'
export type {
  LearningEngineRuntime,
  LearningEngineRuntimeDeps,
} from './create-learning-engine'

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
} from '@/consumer_integration'

export const LE_FACTORIES = {
  area: 'factories',
  phase: 'PR-CI-09' as const,
  status: 'mentor-ai-ks-wired' as const,
  composesOnly: true as const,
  consumerIntegration: true as const,
  dashboard: true as const,
  studySession: true as const,
  guidedStudy: true as const,
  coach: true as const,
  review: true as const,
  practice: true as const,
  mentor: true as const,
  knowledgeServices: false as const,
  search: false as const,
  intelligence: false as const,
  foundation: false as const,
} as const
