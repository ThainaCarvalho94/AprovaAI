import { PRIORITY_WEIGHTS } from '@/learning_engine/constants'
import type { PriorityFactors, PriorityResult } from '@/learning_engine/types'
import { clamp, daysBetween, round0 } from './math'

type PriorityInput = {
  matterWeight: number
  progressPercent: number
  lastStudiedAt: string | null
  daysRemainingExam: number | null
  /** 0–100, nível agregado do usuário. */
  userLevelScore: number
  accuracyPercent: number
  questionsAnswered: number
  now?: Date
}

/**
 * Prioridade 0–100 considerando peso, progresso, tempo sem estudar,
 * proximidade da prova, nível e desempenho.
 */
export function calculatePriority(input: PriorityInput): PriorityResult {
  const now = input.now ?? new Date()
  const weightScore = clamp(input.matterWeight * 12)
  const progressGap = clamp(100 - input.progressPercent)

  const daysSince = daysBetween(input.lastStudiedAt, now)
  const timeSinceScore =
    daysSince == null
      ? 70
      : daysSince >= 14
        ? 100
        : daysSince >= 7
          ? 80
          : daysSince >= 3
            ? 55
            : daysSince >= 1
              ? 30
              : 10

  let examProximity = 40
  if (input.daysRemainingExam != null) {
    if (input.daysRemainingExam <= 14) examProximity = 100
    else if (input.daysRemainingExam <= 30) examProximity = 85
    else if (input.daysRemainingExam <= 60) examProximity = 65
    else if (input.daysRemainingExam <= 120) examProximity = 45
    else examProximity = 25
  }

  const userLevel =
    input.userLevelScore < 40
      ? clamp(100 - input.userLevelScore)
      : clamp(60 - input.userLevelScore * 0.2)

  const performanceGap =
    input.questionsAnswered >= 5 && input.accuracyPercent < 65
      ? clamp(100 - input.accuracyPercent)
      : input.questionsAnswered === 0
        ? 50
        : clamp(80 - input.accuracyPercent)

  const factors: PriorityFactors = {
    weight: weightScore,
    progressGap,
    daysSinceStudy: timeSinceScore,
    examProximity,
    userLevel,
    performanceGap,
  }

  const score = round0(
    clamp(
      factors.weight * PRIORITY_WEIGHTS.matterWeight +
        factors.progressGap * PRIORITY_WEIGHTS.progressGap +
        factors.daysSinceStudy * PRIORITY_WEIGHTS.timeSinceStudy +
        factors.examProximity * PRIORITY_WEIGHTS.examProximity +
        factors.userLevel * PRIORITY_WEIGHTS.userLevel +
        factors.performanceGap * PRIORITY_WEIGHTS.performance,
    ),
  )

  const reasons: string[] = []
  if (factors.weight >= 60) reasons.push('Alto peso no edital')
  if (factors.progressGap >= 60) reasons.push('Baixo progresso')
  if (factors.daysSinceStudy >= 70) reasons.push('Tempo sem estudar')
  if (factors.examProximity >= 80) reasons.push('Proximidade da prova')
  if (factors.performanceGap >= 50 && input.questionsAnswered >= 5) {
    reasons.push('Desempenho abaixo do ideal')
  }
  if (reasons.length === 0) reasons.push('Equilíbrio entre peso e lacunas')

  return { score, factors, reasons }
}
