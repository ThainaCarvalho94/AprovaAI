import type { ContestMatter } from '@/types'
import type { LearningEngineSnapshot } from '@/learning_engine/types'
import { calculatePriority } from './priority'
import { userLevelScore } from './decision'

export type ManualMatterOption = {
  id: string
  name: string
  progressPercent: number
  weight: number
  priority: number
  hoursStudied: number
  questionsAnswered: number
  flashcardsCount: number
  masteryPercent: number
  recommendationScore: number
  sortScore: number
}

/**
 * Ordena matérias do concurso ativo por prioridade/peso/incidência/recomendação.
 */
export function sortMattersForManualSelection(
  matters: ContestMatter[],
  snapshot: LearningEngineSnapshot | null,
): ManualMatterOption[] {
  const level = snapshot ? userLevelScore(snapshot) : 50
  const matterSnap = new Map(snapshot?.matters.map((m) => [m.id, m]) ?? [])

  return matters
    .filter((m) => m.isEnabled)
    .map((matter) => {
      const snap = matterSnap.get(matter.id)
      const priority = calculatePriority({
        matterWeight: matter.weight,
        progressPercent: matter.progressPercent,
        lastStudiedAt: snap?.lastStudiedAt ?? null,
        daysRemainingExam: snapshot?.contest.daysRemaining ?? null,
        userLevelScore: level,
        accuracyPercent: matter.accuracyPercent,
        questionsAnswered: matter.questionsAnswered,
      })

      const masteryPercent =
        matter.questionsAnswered > 0
          ? Math.round(
              matter.progressPercent * 0.45 + matter.accuracyPercent * 0.55,
            )
          : matter.progressPercent

      const recommendationScore = priority.score
      const sortScore =
        priority.score * 0.45 +
        matter.weight * 12 * 0.25 +
        matter.priority * 8 * 0.15 +
        recommendationScore * 0.15

      return {
        id: matter.id,
        name: matter.name,
        progressPercent: matter.progressPercent,
        weight: matter.weight,
        priority: matter.priority,
        hoursStudied: matter.hoursStudied,
        questionsAnswered: matter.questionsAnswered,
        flashcardsCount: matter.flashcardsCount,
        masteryPercent,
        recommendationScore,
        sortScore,
      }
    })
    .sort((a, b) => b.sortScore - a.sortScore)
}

/**
 * Deriva opções manuais do snapshot agregado — evita segundo listMatters.
 * Mesma fórmula de prioridade/ordenação de `sortMattersForManualSelection`.
 */
export function manualMatterOptionsFromSnapshot(
  snapshot: LearningEngineSnapshot,
): ManualMatterOption[] {
  const level = userLevelScore(snapshot)
  const flashcardsByMatter = new Map<string, number>()
  for (const topic of snapshot.topics) {
    flashcardsByMatter.set(
      topic.contestSubjectId,
      (flashcardsByMatter.get(topic.contestSubjectId) ?? 0) + topic.flashcardsCount,
    )
  }

  return snapshot.matters
    .filter((m) => m.isEnabled)
    .map((matter) => {
      const priority = calculatePriority({
        matterWeight: matter.weight,
        progressPercent: matter.progressPercent,
        lastStudiedAt: matter.lastStudiedAt,
        daysRemainingExam: snapshot.contest.daysRemaining,
        userLevelScore: level,
        accuracyPercent: matter.accuracyPercent,
        questionsAnswered: matter.questionsAnswered,
      })

      const masteryPercent =
        matter.questionsAnswered > 0
          ? Math.round(
              matter.progressPercent * 0.45 + matter.accuracyPercent * 0.55,
            )
          : matter.progressPercent

      const recommendationScore = priority.score
      const sortScore =
        priority.score * 0.45 +
        matter.weight * 12 * 0.25 +
        matter.priority * 8 * 0.15 +
        recommendationScore * 0.15

      return {
        id: matter.id,
        name: matter.name,
        progressPercent: matter.progressPercent,
        weight: matter.weight,
        priority: matter.priority,
        hoursStudied: matter.hoursStudied,
        questionsAnswered: matter.questionsAnswered,
        flashcardsCount: flashcardsByMatter.get(matter.id) ?? 0,
        masteryPercent,
        recommendationScore,
        sortScore,
      }
    })
    .sort((a, b) => b.sortScore - a.sortScore)
}
