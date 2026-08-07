import {
  DEFAULT_FLASHCARDS_COUNT,
  DEFAULT_QUESTIONS_COUNT,
  DEFAULT_STUDY_MINUTES,
  DAILY_PLAN_MAX_ITEMS,
  MASTERED_THRESHOLD,
  WEAK_THRESHOLD,
} from '@/learning_engine/constants'
import type {
  ContentNodeRef,
  DailyPlan,
  DailyPlanItem,
  EstimatedCompletion,
  LearningEngineSnapshot,
  NextStudy,
  RecommendedSession,
  ReviewSchedule,
  StrengthContent,
  StudyMomentum,
} from '@/learning_engine/types'
import { calculateMastery } from './mastery'
import { calculatePriority } from './priority'
import { addDaysIso, clamp, round0, round1, todayIsoDate } from './math'

type ScoredNode = ContentNodeRef & {
  recommendedMinutes: number
  reason: string
  action: DailyPlanItem['action']
  daysSince: number
}

function userLevelScore(snapshot: LearningEngineSnapshot): number {
  const enabled = snapshot.matters.filter((m) => m.isEnabled)
  if (enabled.length === 0) return 0
  const answered = enabled.reduce((s, m) => s + m.questionsAnswered, 0)
  const correct = enabled.reduce((s, m) => s + m.correctAnswers, 0)
  const accuracy = answered > 0 ? (correct / answered) * 100 : 0
  const progress =
    enabled.reduce((s, m) => s + m.progressPercent, 0) / enabled.length
  return round0(progress * 0.5 + accuracy * 0.5)
}

function pickWeakestSubtopic(
  snapshot: LearningEngineSnapshot,
  topicId: string,
): { id: string; name: string; masteryPercent: number } | null {
  const list = snapshot.subtopicsByTopicId[topicId] ?? []
  if (list.length === 0) return null
  return [...list].sort((a, b) => a.masteryPercent - b.masteryPercent)[0] ?? null
}

function buildScoredNodes(snapshot: LearningEngineSnapshot, now = new Date()): ScoredNode[] {
  const level = userLevelScore(snapshot)
  const matterById = new Map(snapshot.matters.map((m) => [m.id, m]))
  const nodes: ScoredNode[] = []

  for (const topic of snapshot.topics) {
    const matter = matterById.get(topic.contestSubjectId)
    if (!matter?.isEnabled) continue

    const last =
      topic.lastReview ??
      matter.lastStudiedAt ??
      null

    const priority = calculatePriority({
      matterWeight: matter.weight,
      progressPercent: topic.completionPercent,
      lastStudiedAt: last,
      daysRemainingExam: snapshot.contest.daysRemaining,
      userLevelScore: level,
      accuracyPercent: topic.accuracyPercent,
      questionsAnswered: topic.questionsAnswered,
      now,
    })

    const mastery = calculateMastery({
      contentId: topic.id,
      contentName: topic.name,
      level: 'topic',
      hoursStudied: topic.hoursStudied,
      questionsAnswered: topic.questionsAnswered,
      correctAnswers: topic.correctAnswers,
      accuracyPercent: topic.accuracyPercent,
      flashcardsCount: topic.flashcardsCount,
      lastActivityAt: last,
      completionPercent: topic.completionPercent,
      now,
    })

    if (mastery.masteryPercent >= 100 && topic.completionPercent >= 100) continue

    const sub = pickWeakestSubtopic(snapshot, topic.id)
    const daysSince =
      last == null
        ? 999
        : Math.max(0, (now.getTime() - new Date(last).getTime()) / 86_400_000)

    let action: DailyPlanItem['action'] = 'study'
    if (daysSince >= 3 && topic.completionPercent > 0) action = 'review'
    else if (topic.accuracyPercent < 60 && topic.questionsAnswered >= 5) action = 'questions'
    else if (topic.completionPercent >= 40 && topic.flashcardsCount === 0) action = 'flashcards'

    const overdueBoost =
      daysSince >= 7 && topic.completionPercent > 0 ? 12 : daysSince >= 3 ? 6 : 0
    const errorBoost =
      topic.questionsAnswered >= 5 && topic.accuracyPercent < 55 ? 10 : 0

    nodes.push({
      matterId: matter.id,
      matterName: matter.name,
      topicId: topic.id,
      topicName: topic.name,
      subtopicId: sub?.id ?? null,
      subtopicName: sub?.name ?? null,
      matterWeight: matter.weight,
      masteryPercent: sub?.masteryPercent ?? mastery.masteryPercent,
      priorityScore: clamp(priority.score + overdueBoost + errorBoost),
      recommendedMinutes: Math.max(
        20,
        Math.min(
          topic.estimatedMinutes ?? DEFAULT_STUDY_MINUTES,
          snapshot.contest.dailyGoalMinutes || DEFAULT_STUDY_MINUTES,
        ),
      ),
      reason: priority.reasons[0] ?? 'Prioridade do mentor',
      action,
      daysSince,
    })
  }

  return nodes.sort((a, b) => b.priorityScore - a.priorityScore)
}

export function buildDailyPlan(
  snapshot: LearningEngineSnapshot,
  now = new Date(),
): DailyPlan {
  const nodes = buildScoredNodes(snapshot, now)
  const budget = snapshot.contest.dailyGoalMinutes || 120
  const items: DailyPlanItem[] = []
  let used = 0

  for (const node of nodes) {
    if (items.length >= DAILY_PLAN_MAX_ITEMS) break
    if (used >= budget && items.length > 0) break

    const minutes = Math.min(node.recommendedMinutes, Math.max(20, budget - used))
    items.push({
      order: items.length + 1,
      matterId: node.matterId,
      matterName: node.matterName,
      topicId: node.topicId,
      topicName: node.topicName,
      subtopicId: node.subtopicId,
      subtopicName: node.subtopicName,
      recommendedMinutes: minutes,
      priorityScore: node.priorityScore,
      reason: node.reason,
      action: node.action,
    })
    used += minutes
  }

  return {
    userContestId: snapshot.contest.userContestId,
    date: todayIsoDate(now),
    totalRecommendedMinutes: used,
    dailyGoalMinutes: budget,
    items,
    generatedAt: now.toISOString(),
  }
}

export function pickNextStudy(
  snapshot: LearningEngineSnapshot,
  now = new Date(),
): NextStudy | null {
  const nodes = buildScoredNodes(snapshot, now)
  const best = nodes[0]
  if (!best) return null

  const breadcrumb = [best.matterName, best.topicName]
  if (best.subtopicName) breadcrumb.push(best.subtopicName)

  return {
    matterId: best.matterId,
    matterName: best.matterName,
    topicId: best.topicId,
    topicName: best.topicName,
    subtopicId: best.subtopicId,
    subtopicName: best.subtopicName,
    matterWeight: best.matterWeight,
    masteryPercent: best.masteryPercent,
    priorityScore: best.priorityScore,
    recommendedMinutes: best.recommendedMinutes,
    reason: best.reason,
    action: best.action,
    breadcrumb,
  }
}

export function buildReviewSchedule(
  snapshot: LearningEngineSnapshot,
  now = new Date(),
): ReviewSchedule {
  const nodes = buildScoredNodes(snapshot, now).filter((n) => n.masteryPercent > 0)
  const critical: ContentNodeRef[] = []
  const today: ContentNodeRef[] = []
  const upcoming: ReviewSchedule['upcoming'] = []

  for (const node of nodes) {
    const ref: ContentNodeRef = {
      matterId: node.matterId,
      matterName: node.matterName,
      topicId: node.topicId,
      topicName: node.topicName,
      subtopicId: node.subtopicId,
      subtopicName: node.subtopicName,
      matterWeight: node.matterWeight,
      masteryPercent: node.masteryPercent,
      priorityScore: node.priorityScore,
    }

    if (node.daysSince >= 7) {
      critical.push(ref)
    } else if (node.daysSince >= 1 || node.action === 'review') {
      today.push(ref)
    } else {
      const intervalDays =
        node.masteryPercent >= 80 ? 14 : node.masteryPercent >= 60 ? 7 : 3
      upcoming.push({
        ...ref,
        dueAt: addDaysIso(todayIsoDate(now), intervalDays),
        intervalDays,
      })
    }
  }

  return {
    critical: critical.slice(0, 8),
    today: today.slice(0, 8),
    upcoming: upcoming.slice(0, 12),
    algorithmVersion: 'heuristic_v1',
    notes:
      'Arquitetura de repetição espaçada pronta; intervalo completo estilo SM-2 ainda não ativado.',
  }
}

export function buildRecommendedSession(
  snapshot: LearningEngineSnapshot,
  now = new Date(),
): RecommendedSession | null {
  const next = pickNextStudy(snapshot, now)
  if (!next) return null

  const studyMinutes = next.recommendedMinutes || DEFAULT_STUDY_MINUTES
  const questions = DEFAULT_QUESTIONS_COUNT
  const flashcards = DEFAULT_FLASHCARDS_COUNT
  const includeReview = next.action === 'review' || next.masteryPercent > 30

  const steps: RecommendedSession['steps'] = [
    {
      order: 1,
      kind: 'study',
      label: 'Estudar',
      value: `${next.matterName} → ${next.topicName}${next.subtopicName ? ` → ${next.subtopicName}` : ''}`,
    },
    {
      order: 2,
      kind: 'questions',
      label: 'Questões',
      value: `${questions} questões`,
    },
    {
      order: 3,
      kind: 'flashcards',
      label: 'Flashcards',
      value: `${flashcards} flashcards`,
    },
  ]

  if (includeReview) {
    steps.push({
      order: 4,
      kind: 'review',
      label: 'Revisão',
      value: 'Revisão rápida do conteúdo',
    })
  }

  return {
    matterId: next.matterId,
    matterName: next.matterName,
    topicId: next.topicId,
    topicName: next.topicName,
    subtopicId: next.subtopicId,
    subtopicName: next.subtopicName,
    recommendedMinutes: studyMinutes,
    recommendedQuestions: questions,
    recommendedFlashcards: flashcards,
    includeReview,
    priorityScore: next.priorityScore,
    steps,
    reason: next.reason,
  }
}

export function calculateEstimatedCompletion(
  snapshot: LearningEngineSnapshot,
  now = new Date(),
): EstimatedCompletion {
  const enabled = snapshot.matters.filter((m) => m.isEnabled)
  const completionPercent =
    enabled.length === 0
      ? 0
      : round0(
          enabled.reduce((s, m) => s + m.progressPercent * Math.max(m.weight, 1), 0) /
            enabled.reduce((s, m) => s + Math.max(m.weight, 1), 0),
        )

  let remainingMinutes = 0
  for (const topic of snapshot.topics) {
    const matter = enabled.find((m) => m.id === topic.contestSubjectId)
    if (!matter) continue
    const base = topic.estimatedMinutes ?? DEFAULT_STUDY_MINUTES
    remainingMinutes += Math.round(base * (1 - topic.completionPercent / 100))
  }

  const daily = snapshot.contest.dailyGoalMinutes || 60
  const daysPerWeek = Math.max(1, snapshot.contest.daysPerWeek)
  const effectiveDaily = daily * (daysPerWeek / 7)
  const remainingStudyDays =
    effectiveDaily > 0 ? Math.ceil(remainingMinutes / effectiveDaily) : 0

  const estimatedCompletionDate =
    remainingStudyDays > 0
      ? addDaysIso(todayIsoDate(now), remainingStudyDays)
      : todayIsoDate(now)

  const daysRemainingExam = snapshot.contest.daysRemaining
  const onTrackForExam =
    daysRemainingExam == null
      ? null
      : remainingStudyDays <= daysRemainingExam

  return {
    completionPercent,
    remainingHours: round1(remainingMinutes / 60),
    daysRemainingExam,
    remainingStudyDays,
    estimatedCompletionDate,
    onTrackForExam,
    confidence: snapshot.topics.some((t) => t.estimatedMinutes != null)
      ? 'medium'
      : 'low',
  }
}

export function getWeakSubjects(
  snapshot: LearningEngineSnapshot,
  limit = 5,
): StrengthContent[] {
  return buildScoredNodes(snapshot)
    .filter((n) => n.masteryPercent < WEAK_THRESHOLD)
    .sort((a, b) => a.masteryPercent - b.masteryPercent)
    .slice(0, limit)
    .map((n) => ({
      matterId: n.matterId,
      matterName: n.matterName,
      topicId: n.topicId,
      topicName: n.topicName,
      subtopicId: n.subtopicId,
      subtopicName: n.subtopicName,
      matterWeight: n.matterWeight,
      masteryPercent: n.masteryPercent,
      priorityScore: n.priorityScore,
    }))
}

export function getStrongSubjects(
  snapshot: LearningEngineSnapshot,
  limit = 5,
): StrengthContent[] {
  return buildScoredNodes(snapshot)
    .filter((n) => n.masteryPercent >= MASTERED_THRESHOLD)
    .sort((a, b) => b.masteryPercent - a.masteryPercent)
    .slice(0, limit)
    .map((n) => ({
      matterId: n.matterId,
      matterName: n.matterName,
      topicId: n.topicId,
      topicName: n.topicName,
      subtopicId: n.subtopicId,
      subtopicName: n.subtopicName,
      matterWeight: n.matterWeight,
      masteryPercent: n.masteryPercent,
      priorityScore: n.priorityScore,
    }))
}

export function calculateStudyMomentum(
  snapshot: LearningEngineSnapshot,
): StudyMomentum {
  const streak = snapshot.streakDays
  const consistencyScore = clamp((snapshot.studiedDaysLast14 / 14) * 100)
  const goalSeconds = (snapshot.today.dailyGoalMinutes || 60) * 60
  const weekProductivityProxy = clamp(
    goalSeconds > 0
      ? (snapshot.today.studySeconds / goalSeconds) * 100
      : 0,
  )
  // Usa média aproximada: dias estudados × cumprimento de hoje.
  const productivityScore = clamp(
    consistencyScore * 0.55 + weekProductivityProxy * 0.45,
  )
  const disciplineScore = clamp(
    Math.min(100, streak * 7) * 0.5 + consistencyScore * 0.5,
  )
  const momentumScore = round0(
    streak > 0
      ? consistencyScore * 0.35 + productivityScore * 0.35 + disciplineScore * 0.3
      : consistencyScore * 0.5 + productivityScore * 0.5,
  )

  let label = 'Começando a construir o hábito'
  if (momentumScore >= 80) label = 'Momentum excelente'
  else if (momentumScore >= 60) label = 'Boa constância'
  else if (momentumScore >= 40) label = 'Ritmo em formação'
  else if (momentumScore >= 20) label = 'Precisa retomar a rotina'

  return {
    streakDays: streak,
    consistencyScore: round0(consistencyScore),
    productivityScore: round0(productivityScore),
    disciplineScore: round0(disciplineScore),
    momentumScore,
    label,
  }
}

export { buildScoredNodes, userLevelScore }
