import { MASTERY_WEIGHTS } from '@/learning_engine/constants'
import type { MasteryFactors, MasteryResult } from '@/learning_engine/types'
import { clamp, daysBetween, round0 } from './math'

type MasteryInput = {
  contentId: string
  contentName: string
  level: MasteryResult['level']
  hoursStudied: number
  questionsAnswered: number
  correctAnswers: number
  accuracyPercent: number
  flashcardsCount: number
  lastActivityAt: string | null
  completionPercent?: number
  now?: Date
}

/**
 * Domínio 0–100: horas, questões, acertos, revisões, flashcards e frequência.
 */
export function calculateMastery(input: MasteryInput): MasteryResult {
  const now = input.now ?? new Date()
  const hoursScore = clamp((input.hoursStudied / 8) * 100)
  const questionsScore = clamp((input.questionsAnswered / 40) * 100)
  const accuracy =
    input.questionsAnswered > 0
      ? clamp(input.accuracyPercent)
      : clamp((input.completionPercent ?? 0) * 0.5)
  const reviewsScore = reviewFreshness(input.lastActivityAt, now)
  const flashcardsScore = clamp((input.flashcardsCount / 20) * 100)
  const frequencyScore = studyFrequencyScore(input.lastActivityAt, input.hoursStudied, now)

  const factors: MasteryFactors = {
    hoursStudied: hoursScore,
    questionsResolved: questionsScore,
    accuracyPercent: accuracy,
    reviewsScore,
    flashcardsScore,
    frequencyScore,
  }

  const masteryPercent = round0(
    clamp(
      factors.hoursStudied * MASTERY_WEIGHTS.hours +
        factors.questionsResolved * MASTERY_WEIGHTS.questions +
        factors.accuracyPercent * MASTERY_WEIGHTS.accuracy +
        factors.reviewsScore * MASTERY_WEIGHTS.reviews +
        factors.flashcardsScore * MASTERY_WEIGHTS.flashcards +
        factors.frequencyScore * MASTERY_WEIGHTS.frequency,
    ),
  )

  return {
    contentId: input.contentId,
    contentName: input.contentName,
    level: input.level,
    masteryPercent,
    factors,
  }
}

function reviewFreshness(lastActivityAt: string | null, now: Date): number {
  if (!lastActivityAt) return 0
  const days = daysBetween(lastActivityAt, now)
  if (days == null) return 0
  if (days <= 1) return 100
  if (days <= 3) return 85
  if (days <= 7) return 65
  if (days <= 14) return 40
  if (days <= 30) return 20
  return 5
}

function studyFrequencyScore(
  lastActivityAt: string | null,
  hoursStudied: number,
  now: Date,
): number {
  const freshness = reviewFreshness(lastActivityAt, now)
  const volume = clamp((hoursStudied / 5) * 100)
  return round0(freshness * 0.6 + volume * 0.4)
}
