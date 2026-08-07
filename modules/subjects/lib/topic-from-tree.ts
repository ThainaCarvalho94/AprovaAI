import type { ContestTopic } from '@/types'
import type { ContestTopicTree } from '@/types/knowledge'

/** Extrai o tópico flat a partir da árvore Knowledge (seed subjectsKeys.topic). */
export function topicFromTree(tree: ContestTopicTree): ContestTopic {
  return {
    id: tree.id,
    contestSubjectId: tree.contestSubjectId,
    name: tree.name,
    description: tree.description,
    sortOrder: tree.sortOrder,
    priority: tree.priority,
    difficulty: tree.difficulty,
    weight: tree.weight,
    completionPercent: tree.completionPercent,
    hoursStudied: tree.hoursStudied,
    questionsAnswered: tree.questionsAnswered,
    correctAnswers: tree.correctAnswers,
    accuracyPercent: tree.accuracyPercent,
    flashcardsCount: tree.flashcardsCount,
    lastReview: tree.lastReview,
    status: tree.status,
    statusLabel: tree.statusLabel,
  }
}
