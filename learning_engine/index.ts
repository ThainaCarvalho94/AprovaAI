/**
 * LE-10 / LE-11 / LE-12 — API pública oficial do Learning Engine.
 *
 * Permitido fora deste módulo:
 * - learningEngineService
 * - createLearningEngine (PR-CI-03 — composição LE → Consumer Runtime)
 * - clearLearningEngineSnapshotCache (Session Reset — clear total do snapshot Map)
 * - updateLearningState
 * - useMentorSlice / useSessionSlice / useReviewContext / useMindMapContext / useAiContext
 * - useActiveLearningSession (LE-12 / PR-S2-02 — descoberta de sessão ativa)
 * - useSessionSlice também cobre Guided Session runtime (LE-12 / PR-S2-03)
 * - useDueFlashcards / listDueFlashcards (LE-12 / PR-S2-04 — Review Schedule due)
 * - useStatisticsSummary / useWeekHours / useAccuracyBySubject (LE-12 / PR-S2-07)
 * - useReviewContext (LE-09 — Review Schedule tópicos)
 * - lifecycle da Missão (via learningEngineService / useSessionSlice)
 * - tipos públicos reexportados deste barrel
 *
 * NÃO importar de: utils/, repositories/, constants/, internal/, services/, hooks/, types/.
 * ESLint (no-restricted-imports) bloqueia esses caminhos fora de learning_engine/**.
 *
 * LE-12 / PR-S2-01 — Applications também não importam:
 * repositories/**, intelligenceRepository, guidedSessionRepository, study.repository,
 * dashboard.service (removido PR-S2-05), statistics.service (removido PR-S2-07),
 * recommendation.service (inexistente — não criar), Supabase pedagógico.
 *
 * LE-12 / PR-S2-02 — descoberta de sessão ativa só via:
 * learningEngineService.getActiveSession / useActiveLearningSession.
 *
 * LE-12 / PR-S2-03 — Guided Session runtime só via:
 * useSessionSlice → learningEngineService.guidedSession (port interno).
 * Não importar guidedSessionRepository / guidedSessionService / useGuidedSession.
 *
 * LE-12 / PR-S2-04 — fila due de flashcards só via:
 * learningEngineService.listDueFlashcards / useDueFlashcards.
 * Não chamar flashcardsService.listDue nem ler flashcard_progress.
 *
 * LE-12 / PR-S2-06 — dependências de produto só via ports em learning_engine/internal:
 * studyPort / questionsPort / flashcardsPort / knowledgePort / intelligencePort.
 * learning-engine.service e learning-engine.repository não importam esses serviços/repos.
 *
 * LE-12 / PR-S2-07 — métricas agregadas Statistics só via:
 * learningEngineService.getStatisticsSummary|WeekHours|AccuracyBySubject /
 * useStatisticsSummary / useWeekHours / useAccuracyBySubject.
 * Não importar statisticsService nem ler user_daily_stats na UI.
 *
 * LE-12 / PR-S2-08 — cleanup final: sem shims de migração; query keys oficiais
 * só em learningEngineKeys; grandfather ESLint restante BP-16 / BP-17.
 */

export { learningEngineService } from './services/learning-engine.service'
export { clearLearningEngineSnapshotCache } from './clear-snapshot-cache'

/** PR-CI-03…09 — composição LE → Consumer Runtime + orquestração consumers. */
export {
  createLearningEngine,
  LE_FACTORIES,
} from './factories'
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
  LearningEngineRuntime,
  LearningEngineRuntimeDeps,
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
} from './factories'

import { learningEngineService as _learningEngineService } from './services/learning-engine.service'

/** Atalho público do pipeline de escrita (LE-03). Preferir via service em orquestrações. */
export const updateLearningState = (
  input: Parameters<typeof _learningEngineService.updateLearningState>[0],
) => _learningEngineService.updateLearningState(input)

export {
  useAccuracyBySubject,
  useActiveLearningSession,
  useDueFlashcards,
  useMentorSlice,
  useSessionSlice,
  useReviewContext,
  useMindMapContext,
  useAiContext,
  useStatisticsSummary,
  useWeekHours,
  type UseSessionSliceResult,
} from './hooks'

export type * from './types/public'
export {
  AI_CONTEXT_CAPABILITIES,
  AI_CONTEXT_READY_CAPABILITIES,
} from './types/public'
