/**
 * Modelo oficial do Mentor Concursos (módulo Matérias):
 *
 *   Contest (user_contests)
 *     → Matter (contest_subjects)  — ContestMatter
 *       → Topic (contest_topics)   — ContestTopic
 *         → Subtopic (contest_subtopics) — ContestSubtopic (types/knowledge)
 *           → Progress (subject_progress)
 *
 * Código novo deve seguir esse fluxo via subjectsRepository → mattersService → hooks.
 * Não reintroduzir o CRUD legado de user_subjects.
 *
 * Nomenclatura:
 * - ContestMatter / ContestTopic — progresso e UI do módulo Matérias
 * - ContestSubject (types/contest) — linha leve de configuração do concurso ativo
 * - subjects / topics no catálogo global — apenas FK de ícone/rótulo (não é o modelo de progresso)
 */
import type { ComponentType } from 'react'
import type { LucideProps } from 'lucide-react'
import type {
  MATTER_FILTERS,
  MATTER_SORT_OPTIONS,
  TOPIC_FILTERS,
  TOPIC_SORT_OPTIONS,
} from '@/constants'
import type { ContestQuestionDifficulty } from '@/types/contest'

export type SubjectDifficulty = ContestQuestionDifficulty

export type TopicStudyStatus =
  | 'not_started'
  | 'started'
  | 'in_progress'
  | 'completed'

/** Assunto (contest_topics) com progresso. */
export type ContestTopic = {
  id: string
  contestSubjectId: string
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
}

/** Matéria do concurso ativo (contest_subjects + agregados). */
export type ContestMatter = {
  id: string
  userContestId: string
  catalogSubjectId: string | null
  name: string
  weight: number
  priority: number
  difficulty: SubjectDifficulty
  estimatedQuestions: number | null
  isEnabled: boolean
  progressPercent: number
  sortOrder: number
  topicsTotal: number
  topicsDone: number
  hoursStudied: number
  questionsAnswered: number
  correctAnswers: number
  accuracyPercent: number
  flashcardsCount: number
  iconKey: string | null
  tintKey: string | null
  icon: ComponentType<LucideProps>
  tint: string
  /** Assuntos já carregados com a matéria (evita N+1 / double-fetch). */
  topics: ContestTopic[]
}

export type MatterFilter = (typeof MATTER_FILTERS)[number]
export type MatterSort = (typeof MATTER_SORT_OPTIONS)[number]
export type TopicFilter = (typeof TOPIC_FILTERS)[number]
export type TopicSort = (typeof TOPIC_SORT_OPTIONS)[number]

/** Item de “Continuar estudando” no Dashboard (alimentado pelo Learning Engine). */
export type StudyProgressItem = {
  name: string
  value: number
  lastTopic: string | null
}
