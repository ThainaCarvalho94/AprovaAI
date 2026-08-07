/**
 * LE-10 — Barrel INTERNO do Learning Engine.
 * Não importar de fora do módulo. Use `@/learning_engine` (API pública).
 */
export {
  clamp,
  round0,
  round1,
  daysBetween,
  todayIsoDate,
  addDaysIso,
  formatMinutesLabel,
} from './math'
export { calculatePriority } from './priority'
export { calculateMastery } from './mastery'
export {
  buildDailyPlan,
  pickNextStudy,
  buildReviewSchedule,
  buildRecommendedSession,
  calculateEstimatedCompletion,
  getWeakSubjects,
  getStrongSubjects,
  calculateStudyMomentum,
  buildScoredNodes,
  userLevelScore,
} from './decision'
export {
  calculatePreparationIndex,
  toLearningMetricsRow,
} from './preparation'
export {
  buildAiContextFromMentor,
  buildEmptyAiContext,
} from './ai-context'
export {
  buildReviewContextFromMentor,
  buildReviewContextFromSnapshot,
  buildEmptyReviewContext,
  buildNextReviewsFromSnapshot,
  buildReviewEstimatesFromSchedule,
  reviewWhenLabel,
} from './review-context'
export {
  buildMindMapContext,
  buildEmptyMindMapContext,
  buildMindMapNodeOverlays,
  buildCoachMattersFromMentor,
  resolveReviewPendingSubtopicIds,
  resolvePathSubtopicIds,
  resolveCurrentSubtopicId,
  mindMapNodeId,
  type BuildMindMapContextInput,
} from './mind-map-context'
export {
  assertDailyMissionStatusTransition,
  buildDailyMission,
  buildFrozenMissionPayload,
  canTransitionDailyMissionStatus,
  DAILY_MISSION_STATUS_FLOW,
  FROZEN_DAILY_MISSION_PAYLOAD_VERSION,
  getAllowedDailyMissionTransitions,
  hydrateDailyMissionFromRecommendation,
  type FrozenDailyMissionPayload,
  type PersistedMissionRecommendation,
} from './mission'
export { buildMissionCard, type MissionCard } from './mission-card'
export {
  LEARNING_STATE_PIPELINE_STEPS,
  planLearningStatePipeline,
  coreLearningStatePipelineSteps,
  type LearningStatePipelineStep,
  type UpdateLearningStateInput,
  type UpdateLearningStateMissionAction,
  type UpdateLearningStateResult,
  type SessionPracticeMetrics,
} from './update-learning-state'
export {
  buildCoachFeedback,
  buildSessionSummary,
  type CoachFeedback,
  type SessionSummary,
} from './coach'
export {
  buildDashboardSlice,
  buildEmptyDashboardSlice,
  buildCoachPreview,
  buildContinueStudyingFromSnapshot,
  type DashboardSlice,
  type CoachPreview,
  type DashboardContestStatus,
} from './dashboard-slice'
export {
  buildSessionSlice,
  buildEmptySessionSlice,
  applySessionRuntime,
  type SessionSlice,
  type SessionSliceRuntimeInput,
  type SessionTopicRef,
  type SessionQuestionsSummary,
  type SessionFlashcardsSummary,
  type SessionCompletionProgress,
  type SessionNavigationState,
} from './session-slice'
export {
  buildMentorSlice,
  buildEmptyMentorSlice,
  contestProgressFromSnapshot,
  type MentorSlice,
} from './mentor-slice'
export {
  sortMattersForManualSelection,
  manualMatterOptionsFromSnapshot,
  type ManualMatterOption,
} from './manual-selection'
