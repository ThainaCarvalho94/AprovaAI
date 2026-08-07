/**
 * LE-04 — Dashboard Slice: ViewModel oficial do Mentor para a tela inicial.
 * Composição pura a partir do snapshot + missão + preparation já resolvidos.
 * Sem I/O, sem React Query, sem regras de algoritmo novas.
 */
import type {
  DailyGoal,
  DashboardUser,
  NextReview,
  QuickStats,
} from '@/types/dashboard'
import type { StudyProgressItem } from '@/types/subject'
import type {
  DailyMission,
  DailyPlan,
  DailyPlanItem,
  EstimatedCompletion,
  LearningEngineSnapshot,
  NextStudy,
  PreparationIndex,
  RecommendationStatus,
  StrengthContent,
  StudyMomentum,
} from '@/learning_engine/types'
import {
  getGreeting,
  getInitials,
  formatHoursLabel,
  formatInteger,
  formatPercent,
  minutesToHours,
  secondsToHours,
} from '@/lib/format/dashboard'
import {
  buildDailyPlan,
  calculateEstimatedCompletion,
  calculateStudyMomentum,
  getStrongSubjects,
  getWeakSubjects,
  pickNextStudy,
} from './decision'
import { calculatePreparationIndex as preparationFromSnapshot } from './preparation'
import { buildMissionCard, type MissionCard } from './mission-card'
import { buildNextReviewsFromSnapshot } from './review-context'

/** Prévia do Coach na Home — mesma forma do feedback pós-sessão, sem alterar coach.ts. */
export type CoachPreview = {
  headline: string
  paragraphs: string[]
  nextMissionLabel: string | null
  nextMissionMinutes: number | null
  weakOpportunity: string | null
}

export type DashboardContestStatus = {
  hasActiveContest: boolean
  userContestId: string
  contestName: string
  positionName: string
  organization: string
  examDate: string | null
  daysRemaining: number | null
  missionStatus: RecommendationStatus | null
}

/**
 * Slice oficial — tudo pronto para renderização (Dashboard, Mobile, Widgets, Coach Home).
 */
export type DashboardSlice = {
  profile: DashboardUser
  mission: DailyMission | null
  missionCard: MissionCard | null
  preparationIndex: PreparationIndex | null
  nextStudy: NextStudy | null
  dailyPlan: DailyPlan
  priorities: DailyPlanItem[]
  nextReviews: NextReview[]
  continueStudying: StudyProgressItem[]
  coachPreview: CoachPreview
  weakSubjects: StrengthContent[]
  strongSubjects: StrengthContent[]
  momentum: StudyMomentum
  studyStreak: number
  quickStats: QuickStats
  dailyGoal: DailyGoal
  estimatedCompletion: EstimatedCompletion
  contestStatus: DashboardContestStatus
}

export function buildContinueStudyingFromSnapshot(
  snapshot: LearningEngineSnapshot,
  limit = 3,
): StudyProgressItem[] {
  const nextStudy = pickNextStudy(snapshot)
  const plan = buildDailyPlan(snapshot)
  const studying: StudyProgressItem[] = []

  if (nextStudy) {
    studying.push({
      name: nextStudy.matterName,
      value: Math.round(nextStudy.masteryPercent),
      lastTopic: [nextStudy.subtopicName, nextStudy.topicName].find(Boolean) ?? null,
    })
  }

  for (const item of plan.items ?? []) {
    if (studying.length >= limit) break
    const lastTopic = [item.subtopicName, item.topicName].find(Boolean) ?? null
    if (studying.some((s) => s.name === item.matterName && s.lastTopic === lastTopic)) {
      continue
    }
    studying.push({
      name: item.matterName,
      value: Math.round(Math.min(100, Math.max(0, 100 - item.priorityScore))),
      lastTopic,
    })
  }

  return studying.slice(0, limit)
}

function buildProfile(snapshot: LearningEngineSnapshot): DashboardUser {
  const name = snapshot.userName || 'Estudante'
  return {
    id: snapshot.userId,
    name,
    initials: getInitials(name) || 'E',
    avatarUrl: null,
    greeting: getGreeting(),
    streakDays: snapshot.streakDays,
  }
}

function buildDailyGoal(snapshot: LearningEngineSnapshot): DailyGoal {
  const targetSeconds = (snapshot.today.dailyGoalMinutes || 0) * 60
  const currentSeconds = snapshot.today.studySeconds
  const percent =
    targetSeconds > 0
      ? formatPercent((currentSeconds / targetSeconds) * 100)
      : 0

  return {
    currentHours: secondsToHours(currentSeconds),
    targetHours: minutesToHours(snapshot.today.dailyGoalMinutes || 0),
    percent,
    streakDays: snapshot.streakDays,
  }
}

function buildQuickStats(snapshot: LearningEngineSnapshot): QuickStats {
  const totalHours = snapshot.matters.reduce((sum, m) => sum + (m.hoursStudied || 0), 0)
  const totalQuestions = snapshot.matters.reduce(
    (sum, m) => sum + (m.questionsAnswered || 0),
    0,
  )
  const totalCorrect = snapshot.matters.reduce(
    (sum, m) => sum + (m.correctAnswers || 0),
    0,
  )
  const accuracy =
    totalQuestions > 0 ? formatPercent((totalCorrect / totalQuestions) * 100) : null
  const weekDays = Math.min(7, snapshot.studiedDaysLast14)

  return {
    hoursStudied: formatHoursLabel(Math.round(totalHours * 10) / 10),
    hoursHint:
      totalHours === 0
        ? 'Nenhum estudo registrado'
        : weekDays > 0
          ? `${weekDays} dia${weekDays === 1 ? '' : 's'} com estudo (14d)`
          : 'Retome a rotina esta semana',
    questionsAnswered: formatInteger(totalQuestions),
    questionsHint:
      accuracy === null ? 'Responda suas primeiras questões' : `${accuracy}% de acerto`,
    totalStudySeconds: Math.round(totalHours * 3600),
    totalQuestions,
  }
}

function buildContestStatus(snapshot: LearningEngineSnapshot): DashboardContestStatus {
  return {
    hasActiveContest: Boolean(snapshot.contest.userContestId),
    userContestId: snapshot.contest.userContestId,
    contestName: snapshot.contest.contestName,
    positionName: snapshot.contest.positionName,
    organization: snapshot.contest.organization,
    examDate: snapshot.contest.examDate,
    daysRemaining: snapshot.contest.daysRemaining,
    missionStatus: snapshot.today.missionStatus,
  }
}

/**
 * Prévia do Coach para a Home — usa apenas saídas já existentes do motor.
 * Não altera buildCoachFeedback (pós-sessão).
 */
export function buildCoachPreview(input: {
  preparation: PreparationIndex | null
  momentum: StudyMomentum
  nextStudy: NextStudy | null
  weak: StrengthContent[]
  mission: DailyMission | null
}): CoachPreview {
  const paragraphs: string[] = []

  if (input.preparation) {
    paragraphs.push(input.preparation.headline)
    if (input.preparation.summary) paragraphs.push(input.preparation.summary)
  } else {
    paragraphs.push('Ative um concurso para o mentor montar sua prévia de estudos.')
  }

  paragraphs.push(input.momentum.label)

  const weakOpportunity = input.weak[0]?.matterName ?? null
  if (weakOpportunity) {
    paragraphs.push(`Sua maior oportunidade de melhoria continua sendo ${weakOpportunity}.`)
  }

  const next = input.nextStudy
  const nextMissionLabel = input.mission
    ? [input.mission.subtopicName, input.mission.topicName].find(Boolean) ??
      input.mission.matterName
    : next
      ? [next.subtopicName, next.topicName].find(Boolean) ?? next.matterName
      : null

  return {
    headline: input.preparation?.bandLabel
      ? `Preparação: ${input.preparation.bandLabel}`
      : 'Mentor Concursos',
    paragraphs: paragraphs.slice(0, 4),
    nextMissionLabel,
    nextMissionMinutes:
      input.mission?.estimatedTotalMinutes ?? next?.recommendedMinutes ?? null,
    weakOpportunity,
  }
}

export function buildEmptyDashboardSlice(input?: {
  userId?: string
  userName?: string
}): DashboardSlice {
  const name = input?.userName?.trim() || 'Estudante'
  const userId = input?.userId ?? ''
  const emptyPlan: DailyPlan = {
    userContestId: '',
    date: '',
    totalRecommendedMinutes: 0,
    dailyGoalMinutes: 0,
    items: [],
    generatedAt: new Date().toISOString(),
  }
  const momentum: StudyMomentum = {
    streakDays: 0,
    consistencyScore: 0,
    productivityScore: 0,
    disciplineScore: 0,
    momentumScore: 0,
    label: 'Começando a construir o hábito',
  }
  const estimatedCompletion: EstimatedCompletion = {
    completionPercent: 0,
    remainingHours: 0,
    daysRemainingExam: null,
    remainingStudyDays: 0,
    estimatedCompletionDate: null,
    onTrackForExam: null,
    confidence: 'low',
  }

  return {
    profile: {
      id: userId,
      name,
      initials: getInitials(name) || 'E',
      avatarUrl: null,
      greeting: getGreeting(),
      streakDays: 0,
    },
    mission: null,
    missionCard: null,
    preparationIndex: null,
    nextStudy: null,
    dailyPlan: emptyPlan,
    priorities: [],
    nextReviews: [],
    continueStudying: [],
    coachPreview: {
      headline: 'Mentor Concursos',
      paragraphs: [
        'Selecione um concurso ativo para o mentor montar sua missão e preparação.',
      ],
      nextMissionLabel: null,
      nextMissionMinutes: null,
      weakOpportunity: null,
    },
    weakSubjects: [],
    strongSubjects: [],
    momentum,
    studyStreak: 0,
    quickStats: {
      hoursStudied: '0h',
      hoursHint: 'Nenhum estudo registrado',
      questionsAnswered: '0',
      questionsHint: 'Responda suas primeiras questões',
      totalStudySeconds: 0,
      totalQuestions: 0,
    },
    dailyGoal: {
      currentHours: 0,
      targetHours: 0,
      percent: 0,
      streakDays: 0,
    },
    estimatedCompletion,
    contestStatus: {
      hasActiveContest: false,
      userContestId: '',
      contestName: '',
      positionName: '',
      organization: '',
      examDate: null,
      daysRemaining: null,
      missionStatus: null,
    },
  }
}

/**
 * Monta a Dashboard Slice a partir do estado já carregado do Learning Engine.
 * preparation pode ser omitido — deriva do snapshot sem persistir.
 * nextReviews: preferir Review Context (LE-09) para evitar algoritmo paralelo.
 */
export function buildDashboardSlice(input: {
  snapshot: LearningEngineSnapshot
  mission: DailyMission | null
  preparation?: PreparationIndex | null
  /** LE-09 — quando fornecido, não recalcula nextReviews. */
  nextReviews?: NextReview[]
}): DashboardSlice {
  const { snapshot, mission } = input
  const preparation =
    input.preparation === undefined
      ? preparationFromSnapshot(snapshot)
      : input.preparation

  const dailyPlan = buildDailyPlan(snapshot)
  const nextStudy = pickNextStudy(snapshot)
  const weakSubjects = getWeakSubjects(snapshot, 5)
  const strongSubjects = getStrongSubjects(snapshot, 5)
  const momentum = calculateStudyMomentum(snapshot)
  const estimatedCompletion = calculateEstimatedCompletion(snapshot)
  const missionCard =
    mission != null ? buildMissionCard({ snapshot, mission }) : null

  return {
    profile: buildProfile(snapshot),
    mission,
    missionCard,
    preparationIndex: preparation,
    nextStudy,
    dailyPlan,
    priorities: (dailyPlan.items ?? []).slice(0, 5),
    nextReviews:
      input.nextReviews ?? buildNextReviewsFromSnapshot(snapshot, 3),
    continueStudying: buildContinueStudyingFromSnapshot(snapshot, 3),
    coachPreview: buildCoachPreview({
      preparation,
      momentum,
      nextStudy,
      weak: weakSubjects,
      mission,
    }),
    weakSubjects,
    strongSubjects,
    momentum,
    studyStreak: snapshot.streakDays,
    quickStats: buildQuickStats(snapshot),
    dailyGoal: buildDailyGoal(snapshot),
    estimatedCompletion,
    contestStatus: buildContestStatus(snapshot),
  }
}
