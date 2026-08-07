/**
 * LE-10 — Contratos de tipo da API pública do Learning Engine.
 * Consumidores externos devem importar destes tipos (via `@/learning_engine`),
 * não de builders/utils/repositories internos.
 */

export type {
  ContentNodeRef,
  DailyMission,
  DailyMissionStep,
  DailyPlan,
  DailyPlanItem,
  EstimatedCompletion,
  LearningMetricsRow,
  NextStudy,
  PreparationBand,
  PreparationIndex,
  RecommendationKind,
  RecommendationStatus,
  RecommendedSession,
  ReviewSchedule,
  StrengthContent,
  StudyMomentum,
} from './learning-engine'

export type {
  AiContextContest,
  AiContextFocus,
  AiContextHistory,
  AiContextPresentation,
  AiContextToday,
  AiContextUserState,
  AiFutureCapability,
  AiLearningContext,
} from './ai-context'
export {
  AI_CONTEXT_CAPABILITIES,
  AI_CONTEXT_READY_CAPABILITIES,
} from './ai-context'

export type {
  MindMapContext,
  MindMapFocus,
  MindMapMasterySummary,
  MindMapNodeRef,
  MindMapProgressSummary,
  MindMapReviewMetadata,
  MindMapSuggestedNavigation,
  MindMapTopicRef,
  MindMapVisualMetadata,
} from './mind-map-context'

export type {
  FlashcardReviewsSummary,
  ReviewContext,
  ReviewHistorySummary,
  ReviewMetrics,
  ReviewPriorityBucket,
  ReviewProgress,
  ReviewQueueItem,
  ReviewRecommendation,
  SubjectReviewGroup,
  SubtopicReviewGroup,
  TopicReviewGroup,
} from './review-context'

export type { MentorSlice } from '../utils/mentor-slice'
export type {
  CoachPreview,
  DashboardContestStatus,
  DashboardSlice,
} from '../utils/dashboard-slice'
export type {
  SessionCompletionProgress,
  SessionFlashcardsSummary,
  SessionNavigationState,
  SessionQuestionsSummary,
  SessionSlice,
  SessionTopicRef,
} from '../utils/session-slice'
export type { MissionCard } from '../utils/mission-card'
export type { CoachFeedback, SessionSummary } from '../utils/coach'
export type { ManualMatterOption } from '../utils/manual-selection'
export type {
  SessionPracticeMetrics,
  UpdateLearningStateInput,
  UpdateLearningStateMissionAction,
  UpdateLearningStateResult,
} from '../utils/update-learning-state'
