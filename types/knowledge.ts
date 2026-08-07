/**
 * Árvore de conhecimento do modelo Contest:
 * contest_topics → contest_subtopics (+ subject_progress / objetivos).
 * Tipos oficiais: ContestTopicTree, ContestSubtopic — não confundir com o catálogo `topics`.
 */
import type { SubjectDifficulty, TopicStudyStatus } from '@/types/subject'

export type ContestProgressStatus =
  | 'not_started'
  | 'in_progress'
  | 'completed'
  | 'mastered'

export type ContestLearningObjective = {
  id: string
  contestSubtopicId: string
  officialLearningObjectiveId: string | null
  code: string | null
  title: string
  description: string | null
  bloomLevel: number | null
  sortOrder: number
}

export type ContestSubtopicProgress = {
  masteryPercent: number
  hoursStudied: number
  questionsAnswered: number
  correctAnswers: number
  accuracyPercent: number
  flashcardsReviewed: number
  objectivesCompleted: number
  lastStudiedAt: string | null
  status: ContestProgressStatus
  statusLabel: string
}

export type ContestSubtopic = ContestSubtopicProgress & {
  id: string
  contestTopicId: string
  officialSubtopicId: string | null
  name: string
  description: string | null
  sortOrder: number
  difficulty: SubjectDifficulty
  estimatedMinutes: number | null
  objectives: ContestLearningObjective[]
  objectivesTotal: number
  objectivesDone: number
}

export type ContestTopicTree = {
  id: string
  contestSubjectId: string
  officialTopicId: string | null
  name: string
  description: string | null
  sortOrder: number
  priority: number
  difficulty: SubjectDifficulty
  weight: number
  completionPercent: number
  hoursStudied: number
  questionsAnswered: number
  correctAnswers: number
  accuracyPercent: number
  flashcardsCount: number
  lastReview: string | null
  status: TopicStudyStatus
  statusLabel: string
  subtopics: ContestSubtopic[]
  subtopicsTotal: number
  subtopicsDone: number
  objectivesTotal: number
}
