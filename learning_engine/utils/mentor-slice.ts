/**
 * LE-06 — Mentor Slice: ViewModel oficial completo do Mentor.
 * Composição pura a partir das saídas de updateLearningState
 * (snapshot + preparation + mission + missionCard).
 * Sem I/O, sem React Query, sem regras de algoritmo novas.
 */
import type { NextReview } from '@/types/dashboard'
import type { ContestProgress } from '@/types/contest'
import type {
  DailyMission,
  DailyPlan,
  DailyPlanItem,
  EstimatedCompletion,
  LearningEngineSnapshot,
  LearningMetricsRow,
  NextStudy,
  PreparationIndex,
  ReviewSchedule,
  StrengthContent,
  StudyMomentum,
} from '@/learning_engine/types'
import { toLearningMetricsRow } from './preparation'
import { buildMissionCard, type MissionCard } from './mission-card'
import {
  buildDashboardSlice,
  buildEmptyDashboardSlice,
  type CoachPreview,
  type DashboardContestStatus,
  type DashboardSlice,
} from './dashboard-slice'
import { buildReviewContextFromSnapshot } from './review-context'
import {
  buildEmptySessionSlice,
  buildSessionSlice,
  type SessionSlice,
} from './session-slice'

/**
 * Slice oficial do Mentor — tudo o que o Mentor sabe sobre o usuário agora.
 * Única API pública para Dashboard, Coach, Home, Widgets, Mobile, IA.
 */
export type MentorSlice = {
  contest: DashboardContestStatus
  mission: DailyMission | null
  missionCard: MissionCard | null
  preparation: PreparationIndex | null
  dashboard: DashboardSlice
  session: SessionSlice
  coachPreview: CoachPreview
  nextStudy: NextStudy | null
  nextReviews: NextReview[]
  /** Agenda completa de revisões (mesma fonte de nextReviews). */
  reviewSchedule: ReviewSchedule
  priorities: DailyPlanItem[]
  dailyPlan: DailyPlan
  momentum: StudyMomentum
  studyStreak: number
  weakSubjects: StrengthContent[]
  strongSubjects: StrengthContent[]
  contestProgress: ContestProgress
  completion: EstimatedCompletion
  learningMetrics: LearningMetricsRow | null
}

/**
 * Progresso do concurso derivado do snapshot já carregado
 * (sem consulta extra, sem algoritmo novo).
 */
export function contestProgressFromSnapshot(
  snapshot: LearningEngineSnapshot,
): ContestProgress {
  const matters = snapshot.matters
  const enabled = matters.filter((m) => m.isEnabled)
  const pool = enabled.length > 0 ? enabled : matters

  const overallPercent =
    pool.length === 0
      ? 0
      : Math.round(
          pool.reduce((sum, m) => sum + m.progressPercent, 0) / pool.length,
        )

  let flashcardsReviewed = 0
  for (const list of Object.values(snapshot.subtopicsByTopicId)) {
    for (const sub of list) {
      flashcardsReviewed += sub.flashcardsReviewed
    }
  }

  const lastStudiedAt =
    matters
      .map((m) => m.lastStudiedAt)
      .filter((v): v is string => Boolean(v))
      .sort()
      .at(-1) ?? null

  return {
    totalStudyMinutes: Math.round(
      matters.reduce((sum, m) => sum + m.hoursStudied, 0) * 60,
    ),
    totalQuestions: matters.reduce((sum, m) => sum + m.questionsAnswered, 0),
    correctQuestions: matters.reduce((sum, m) => sum + m.correctAnswers, 0),
    flashcardsReviewed,
    subjectsCompleted: matters.filter((m) => m.progressPercent >= 100).length,
    overallPercent,
    lastStudiedAt,
  }
}

export function buildEmptyMentorSlice(options?: {
  userId?: string
}): MentorSlice {
  const dashboard = buildEmptyDashboardSlice(options)
  const session = buildEmptySessionSlice(options)

  return {
    contest: dashboard.contestStatus,
    mission: null,
    missionCard: null,
    preparation: null,
    dashboard,
    session,
    coachPreview: dashboard.coachPreview,
    nextStudy: null,
    nextReviews: [],
    reviewSchedule: {
      critical: [],
      today: [],
      upcoming: [],
      algorithmVersion: 'heuristic_v1',
      notes: '',
    },
    priorities: [],
    dailyPlan: dashboard.dailyPlan,
    momentum: dashboard.momentum,
    studyStreak: 0,
    weakSubjects: [],
    strongSubjects: [],
    contestProgress: {
      totalStudyMinutes: 0,
      totalQuestions: 0,
      correctQuestions: 0,
      flashcardsReviewed: 0,
      subjectsCompleted: 0,
      overallPercent: 0,
      lastStudiedAt: null,
    },
    completion: dashboard.estimatedCompletion,
    learningMetrics: null,
  }
}

/**
 * Monta a Mentor Slice a partir das saídas oficiais de updateLearningState.
 * Reutiliza Dashboard Slice + Session Slice — sem recalcular o pipeline.
 */
export function buildMentorSlice(input: {
  snapshot: LearningEngineSnapshot
  mission: DailyMission | null
  preparation?: PreparationIndex | null
  missionCard?: MissionCard | null
}): MentorSlice {
  const { snapshot, mission } = input
  const preparation =
    input.preparation === undefined ? null : input.preparation

  const missionCard =
    input.missionCard !== undefined
      ? input.missionCard
      : mission != null
        ? buildMissionCard({ snapshot, mission })
        : null

  /** LE-09 — schedule + nextReviews antes da Dashboard Slice (sem algoritmo paralelo). */
  const review = buildReviewContextFromSnapshot(snapshot, {
    nextReviewsLimit: 3,
  })

  const dashboard = buildDashboardSlice({
    snapshot,
    mission,
    preparation: preparation ?? undefined,
    nextReviews: review.nextReviews,
  })

  const session = buildSessionSlice({
    snapshot,
    mission,
    preparation: preparation ?? undefined,
    missionCard,
  })

  const resolvedPreparation = dashboard.preparationIndex

  return {
    contest: dashboard.contestStatus,
    mission,
    missionCard,
    preparation: resolvedPreparation,
    dashboard,
    session,
    coachPreview: dashboard.coachPreview,
    nextStudy: dashboard.nextStudy,
    nextReviews: review.nextReviews,
    reviewSchedule: review.schedule,
    priorities: dashboard.priorities,
    dailyPlan: dashboard.dailyPlan,
    momentum: dashboard.momentum,
    studyStreak: dashboard.studyStreak,
    weakSubjects: dashboard.weakSubjects,
    strongSubjects: dashboard.strongSubjects,
    contestProgress: contestProgressFromSnapshot(snapshot),
    completion: dashboard.estimatedCompletion,
    learningMetrics:
      resolvedPreparation != null
        ? toLearningMetricsRow(resolvedPreparation, snapshot)
        : null,
  }
}
