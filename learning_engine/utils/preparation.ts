import {
  PREPARATION_BANDS,
  PREPARATION_WEIGHTS,
  MASTERED_THRESHOLD,
  WEAK_THRESHOLD,
} from '@/learning_engine/constants'
import type {
  LearningEngineSnapshot,
  LearningMetricsRow,
  PreparationBand,
  PreparationIndex,
} from '@/learning_engine/types'
import {
  buildReviewSchedule,
  calculateEstimatedCompletion,
  calculateStudyMomentum,
  getStrongSubjects,
  getWeakSubjects,
} from './decision'
import { calculateMastery } from './mastery'
import { clamp, round0 } from './math'

function bandFromIndex(index: number): {
  band: PreparationBand
  bandLabel: string
  colorToken: PreparationIndex['colorToken']
} {
  if (index <= PREPARATION_BANDS.critical.max) {
    return {
      band: 'critical',
      bandLabel: PREPARATION_BANDS.critical.label,
      colorToken: PREPARATION_BANDS.critical.colorToken,
    }
  }
  if (index <= PREPARATION_BANDS.developing.max) {
    return {
      band: 'developing',
      bandLabel: PREPARATION_BANDS.developing.label,
      colorToken: PREPARATION_BANDS.developing.colorToken,
    }
  }
  if (index <= PREPARATION_BANDS.solid.max) {
    return {
      band: 'solid',
      bandLabel: PREPARATION_BANDS.solid.label,
      colorToken: PREPARATION_BANDS.solid.colorToken,
    }
  }
  return {
    band: 'strong',
    bandLabel: PREPARATION_BANDS.strong.label,
    colorToken: PREPARATION_BANDS.strong.colorToken,
  }
}

function reviewCompletionScore(snapshot: LearningEngineSnapshot): number {
  const schedule = buildReviewSchedule(snapshot)
  const due = schedule.critical.length + schedule.today.length
  if (due === 0) return 100
  // Sem histórico de conclusão de revisão: proxy pela frescor média.
  const topicsWithReview = snapshot.topics.filter((t) => t.lastReview != null).length
  const coverage = (topicsWithReview / Math.max(1, snapshot.topics.length)) * 100
  const overduePenalty = Math.min(40, schedule.critical.length * 8)
  return clamp(coverage - overduePenalty)
}

function missionCompletionScore(snapshot: LearningEngineSnapshot): number {
  if (snapshot.today.missionStatus === 'done') return 100
  if (snapshot.today.missionStatus === 'in_progress') return 50
  const goalSeconds = (snapshot.today.dailyGoalMinutes || 60) * 60
  if (goalSeconds <= 0) return 0
  return clamp((snapshot.today.studySeconds / goalSeconds) * 100)
}

function timeRemainingScore(
  daysRemaining: number | null,
  remainingStudyDays: number,
): number {
  if (daysRemaining == null) return 55
  if (daysRemaining <= 0) return 20
  if (remainingStudyDays <= daysRemaining * 0.7) return 100
  if (remainingStudyDays <= daysRemaining) return 75
  if (remainingStudyDays <= daysRemaining * 1.3) return 45
  return 20
}

/**
 * Índice de Preparação 0–100.
 * NÃO representa chance de aprovação — apenas o nível atual de preparação.
 */
export function calculatePreparationIndex(
  snapshot: LearningEngineSnapshot,
  now = new Date(),
): PreparationIndex {
  const completion = calculateEstimatedCompletion(snapshot, now)
  const momentum = calculateStudyMomentum(snapshot)
  const weak = getWeakSubjects(snapshot, 3)
  const strong = getStrongSubjects(snapshot, 3)

  const topicMasteries = snapshot.topics.map((t) =>
    calculateMastery({
      contentId: t.id,
      contentName: t.name,
      level: 'topic',
      hoursStudied: t.hoursStudied,
      questionsAnswered: t.questionsAnswered,
      correctAnswers: t.correctAnswers,
      accuracyPercent: t.accuracyPercent,
      flashcardsCount: t.flashcardsCount,
      lastActivityAt: t.lastReview,
      completionPercent: t.completionPercent,
      now,
    }).masteryPercent,
  )

  const masteryAverage =
    topicMasteries.length > 0
      ? round0(topicMasteries.reduce((s, v) => s + v, 0) / topicMasteries.length)
      : 0

  const enabled = snapshot.matters.filter((m) => m.isEnabled)
  const answered = enabled.reduce((s, m) => s + m.questionsAnswered, 0)
  const correct = enabled.reduce((s, m) => s + m.correctAnswers, 0)
  const accuracy = answered > 0 ? round0((correct / answered) * 100) : 0

  const factors = {
    editalCompletion: completion.completionPercent,
    masteryAverage,
    regularity: momentum.consistencyScore,
    reviewCompletion: round0(reviewCompletionScore(snapshot)),
    accuracy,
    missionCompletion: round0(missionCompletionScore(snapshot)),
    timeRemaining: round0(
      timeRemainingScore(snapshot.contest.daysRemaining, completion.remainingStudyDays),
    ),
  }

  const index = round0(
    clamp(
      factors.editalCompletion * PREPARATION_WEIGHTS.editalCompletion +
        factors.masteryAverage * PREPARATION_WEIGHTS.masteryAverage +
        factors.regularity * PREPARATION_WEIGHTS.regularity +
        factors.reviewCompletion * PREPARATION_WEIGHTS.reviewCompletion +
        factors.accuracy * PREPARATION_WEIGHTS.accuracy +
        factors.missionCompletion * PREPARATION_WEIGHTS.missionCompletion +
        factors.timeRemaining * PREPARATION_WEIGHTS.timeRemaining,
    ),
  )

  const { band, bandLabel, colorToken } = bandFromIndex(index)

  const strongPoints =
    strong.length > 0
      ? [...new Set(strong.map((s) => s.matterName))].slice(0, 3)
      : enabled
          .filter((m) => m.progressPercent >= MASTERED_THRESHOLD)
          .map((m) => m.name)
          .slice(0, 3)

  const attentionPoints =
    weak.length > 0
      ? [...new Set(weak.map((w) => w.matterName))].slice(0, 3)
      : enabled
          .filter((m) => m.progressPercent < WEAK_THRESHOLD)
          .sort((a, b) => a.progressPercent - b.progressPercent)
          .map((m) => m.name)
          .slice(0, 3)

  const headline =
    index >= 70
      ? 'Você está evoluindo de forma consistente.'
      : index >= 45
        ? 'Há progresso, mas ainda há espaço para acelerar.'
        : 'Sua preparação está no começo — o mentor vai te guiar.'

  const onTrack = completion.onTrackForExam
  const summary =
    onTrack === true
      ? 'Se continuar mantendo sua média diária de estudos poderá concluir todo o edital antes da prova.'
      : onTrack === false
        ? 'No ritmo atual, o edital pode ultrapassar a data da prova — priorize as matérias de maior peso.'
        : 'Continue cumprindo a meta diária para conquistar o edital com segurança.'

  const recommendation =
    attentionPoints.length > 0
      ? `Priorize ${attentionPoints[0]} durante os próximos dias.`
      : 'Mantenha o ritmo e revise os conteúdos já estudados.'

  return {
    index,
    band,
    bandLabel,
    colorToken,
    headline,
    summary,
    strongPoints,
    attentionPoints,
    recommendation,
    factors,
    estimatedCompletionDate: completion.estimatedCompletionDate,
    computedAt: now.toISOString(),
  }
}

export function toLearningMetricsRow(
  preparation: PreparationIndex,
  snapshot: LearningEngineSnapshot,
): LearningMetricsRow {
  const completion = calculateEstimatedCompletion(snapshot)
  return {
    preparationIndex: preparation.index,
    masteryAverage: preparation.factors.masteryAverage,
    dailyGoalCompletion: preparation.factors.missionCompletion,
    reviewCompletion: preparation.factors.reviewCompletion,
    estimatedCompletionDate: preparation.estimatedCompletionDate,
    completionPercent: preparation.factors.editalCompletion,
    accuracyPercent: preparation.factors.accuracy,
    regularityScore: preparation.factors.regularity,
    missionCompletion: preparation.factors.missionCompletion,
    daysRemaining: snapshot.contest.daysRemaining,
    streakDays: snapshot.streakDays,
    analysisSummary: preparation.summary,
    analysisHeadline: preparation.headline,
    strongSubjects: preparation.strongPoints,
    weakSubjects: preparation.attentionPoints,
    recommendationText: preparation.recommendation,
  }
}

