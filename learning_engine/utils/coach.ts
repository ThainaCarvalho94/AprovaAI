import type {
  EstimatedCompletion,
  LearningEngineSnapshot,
  NextStudy,
  PreparationIndex,
  StrengthContent,
} from '@/learning_engine/types'
import { formatMinutesLabel, round0 } from './math'

export type CoachFeedback = {
  headline: string
  paragraphs: string[]
  nextMissionLabel: string | null
  nextMissionMinutes: number | null
  weakOpportunity: string | null
}

export type SessionSummary = {
  title: string
  studiedMinutes: number
  questions: number
  flashcards: number
  masteryBefore: number
  masteryAfter: number
  masteryDelta: number
  xpGained: number
  streakDays: number
  dailyGoalPercent: number
  preparationIndex: number
  nextStudy: NextStudy | null
  coach: CoachFeedback
}

function masteryAfterFromDuration(
  before: number,
  durationSeconds: number,
): number {
  const boost = Math.min(8, Math.max(1, Math.round(durationSeconds / 300)))
  return Math.min(100, before + boost)
}

/**
 * Feedback do Modo Coach após a sessão (determinístico, sem IA).
 */
export function buildCoachFeedback(input: {
  topicName: string
  masteryBefore: number
  masteryAfter: number
  streakDays: number
  preparation: PreparationIndex
  completion: EstimatedCompletion
  weak: StrengthContent[]
  next: NextStudy | null
  questionsAnswered?: number
  questionsCorrect?: number
  flashcardsReviewed?: number
}): CoachFeedback {
  const paragraphs: string[] = [
    `Seu domínio em ${input.topicName} aumentou de ${input.masteryBefore}% para ${input.masteryAfter}%.`,
    `Você mantém uma sequência de ${input.streakDays} ${input.streakDays === 1 ? 'dia' : 'dias'}.`,
    `Seu Índice de Preparação subiu para ${input.preparation.index}%.`,
  ]

  if ((input.questionsAnswered ?? 0) > 0) {
    const accuracy =
      input.questionsAnswered! > 0
        ? Math.round(((input.questionsCorrect ?? 0) / input.questionsAnswered!) * 100)
        : 0
    paragraphs.push(
      `Nesta sessão você respondeu ${input.questionsAnswered} questão${input.questionsAnswered === 1 ? '' : 'ões'} com ${accuracy}% de acertos.`,
    )
  }

  if ((input.flashcardsReviewed ?? 0) > 0) {
    paragraphs.push(
      `Você revisou ${input.flashcardsReviewed} flashcard${input.flashcardsReviewed === 1 ? '' : 's'}.`,
    )
  }

  if (input.completion.onTrackForExam === true) {
    paragraphs.push('Mantendo esse ritmo você concluirá o edital antes da prova.')
  } else if (input.completion.onTrackForExam === false) {
    paragraphs.push(
      'Acelerar um pouco o ritmo ajuda a concluir o edital com mais segurança antes da prova.',
    )
  }

  const weakOpportunity = input.weak[0]?.matterName ?? null
  if (weakOpportunity) {
    paragraphs.push(
      `Sua maior oportunidade de melhoria continua sendo ${weakOpportunity}.`,
    )
  }

  return {
    headline: 'Parabéns!',
    paragraphs,
    nextMissionLabel: input.next
      ? [input.next.subtopicName, input.next.topicName].find(Boolean) ??
        input.next.matterName
      : null,
    nextMissionMinutes: input.next?.recommendedMinutes ?? null,
    weakOpportunity,
  }
}

export function buildSessionSummary(input: {
  snapshot: LearningEngineSnapshot
  topicName: string
  durationSeconds: number
  masteryBefore: number
  xpReward: number
  questionsAnswered: number
  questionsCorrect?: number
  flashcardsReviewed: number
  preparation: PreparationIndex
  completion: EstimatedCompletion
  weak: StrengthContent[]
  next: NextStudy | null
}): SessionSummary {
  const masteryAfter = masteryAfterFromDuration(
    input.masteryBefore,
    input.durationSeconds,
  )
  const studiedMinutes = Math.max(1, Math.round(input.durationSeconds / 60))
  const goalSeconds = (input.snapshot.today.dailyGoalMinutes || 60) * 60
  const studySeconds = input.snapshot.today.studySeconds + input.durationSeconds
  const dailyGoalPercent =
    goalSeconds > 0 ? round0(Math.min(100, (studySeconds / goalSeconds) * 100)) : 0

  const coach = buildCoachFeedback({
    topicName: input.topicName,
    masteryBefore: input.masteryBefore,
    masteryAfter,
    streakDays: input.snapshot.streakDays || 1,
    preparation: input.preparation,
    completion: input.completion,
    weak: input.weak,
    next: input.next,
    questionsAnswered: input.questionsAnswered,
    questionsCorrect: input.questionsCorrect,
    flashcardsReviewed: input.flashcardsReviewed,
  })

  if (coach.nextMissionLabel && coach.nextMissionMinutes != null) {
    coach.paragraphs.push(
      `Sua próxima missão será: ${coach.nextMissionLabel} · ${formatMinutesLabel(coach.nextMissionMinutes)}.`,
    )
  }

  return {
    title: 'Missão Concluída',
    studiedMinutes,
    questions: input.questionsAnswered,
    flashcards: input.flashcardsReviewed,
    masteryBefore: input.masteryBefore,
    masteryAfter,
    masteryDelta: masteryAfter - input.masteryBefore,
    xpGained: input.xpReward,
    streakDays: Math.max(1, input.snapshot.streakDays),
    dailyGoalPercent,
    preparationIndex: input.preparation.index,
    nextStudy: input.next,
    coach,
  }
}
