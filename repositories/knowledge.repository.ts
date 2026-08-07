import { createClient } from '@/lib/supabase/client'
import { requireUserId } from '@/lib/supabase/require-user'
import { unwrapOne } from '@/lib/supabase/unwrap'
import {
  progressStatusLabel,
  resolveTopicStatus,
  toDifficulty,
  topicStatusLabel,
} from '@/lib/subjects/mappers'
import { subjectsRepository } from '@/repositories/subjects.repository'
import type {
  ContestLearningObjective,
  ContestProgressStatus,
  ContestSubtopic,
  ContestTopicTree,
} from '@/types/knowledge'

type SubtopicProgressJoin = {
  mastery_percent: number | string
  hours_studied: number | string
  questions_answered: number
  correct_answers: number
  flashcards_reviewed: number
  objectives_completed: number
  last_studied_at: string | null
  status: ContestProgressStatus
} | null

type ObjectiveRow = {
  id: string
  contest_subtopic_id: string
  official_learning_objective_id: string | null
  code: string | null
  title: string
  description: string | null
  bloom_level: number | null
  sort_order: number
}

type SubtopicRow = {
  id: string
  contest_topic_id: string
  official_subtopic_id: string | null
  name: string
  description: string | null
  sort_order: number
  difficulty: string
  estimated_minutes: number | null
  contest_subtopic_progress?: SubtopicProgressJoin | SubtopicProgressJoin[] | null
  contest_learning_objectives?: ObjectiveRow[] | null
}

type TopicProgressJoin = {
  completion_percentage: number | string
  hours_studied: number | string
  questions_answered: number
  correct_answers: number
  flashcards_count: number
  last_review: string | null
} | null

type TopicTreeRow = {
  id: string
  contest_subject_id: string
  official_topic_id: string | null
  name: string
  description: string | null
  sort_order: number
  priority: number
  difficulty: string
  weight: number | string
  subject_progress?: TopicProgressJoin | TopicProgressJoin[] | null
  contest_subtopics?: SubtopicRow[] | null
}

function mapObjective(row: ObjectiveRow): ContestLearningObjective {
  return {
    id: row.id,
    contestSubtopicId: row.contest_subtopic_id,
    officialLearningObjectiveId: row.official_learning_objective_id,
    code: row.code,
    title: row.title,
    description: row.description,
    bloomLevel: row.bloom_level,
    sortOrder: row.sort_order,
  }
}

function mapSubtopic(row: SubtopicRow): ContestSubtopic {
  const progress = unwrapOne(row.contest_subtopic_progress)
  const masteryPercent = Math.round(Number(progress?.mastery_percent ?? 0))
  const questionsAnswered = Number(progress?.questions_answered ?? 0)
  const correctAnswers = Number(progress?.correct_answers ?? 0)
  const objectives = [...(row.contest_learning_objectives ?? [])]
    .sort((a, b) => a.sort_order - b.sort_order || a.title.localeCompare(b.title))
    .map(mapObjective)
  const objectivesDone = Number(progress?.objectives_completed ?? 0)
  const status = (progress?.status ?? 'not_started') as ContestProgressStatus

  return {
    id: row.id,
    contestTopicId: row.contest_topic_id,
    officialSubtopicId: row.official_subtopic_id,
    name: row.name,
    description: row.description,
    sortOrder: row.sort_order,
    difficulty: toDifficulty(row.difficulty),
    estimatedMinutes: row.estimated_minutes,
    masteryPercent,
    hoursStudied: Number(progress?.hours_studied ?? 0),
    questionsAnswered,
    correctAnswers,
    accuracyPercent:
      questionsAnswered > 0 ? Math.round((correctAnswers / questionsAnswered) * 100) : 0,
    flashcardsReviewed: Number(progress?.flashcards_reviewed ?? 0),
    objectivesCompleted: objectivesDone,
    lastStudiedAt: progress?.last_studied_at ?? null,
    status,
    statusLabel: progressStatusLabel(status),
    objectives,
    objectivesTotal: objectives.length,
    objectivesDone: Math.min(objectivesDone, objectives.length),
  }
}

function mapTopicTree(row: TopicTreeRow): ContestTopicTree {
  const progress = unwrapOne(row.subject_progress)
  const completionPercent = Math.round(Number(progress?.completion_percentage ?? 0))
  const questionsAnswered = Number(progress?.questions_answered ?? 0)
  const correctAnswers = Number(progress?.correct_answers ?? 0)
  const status = resolveTopicStatus(completionPercent)
  const subtopics = [...(row.contest_subtopics ?? [])]
    .sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name))
    .map(mapSubtopic)
  const subtopicsDone = subtopics.filter(
    (s) => s.status === 'completed' || s.status === 'mastered',
  ).length
  const objectivesTotal = subtopics.reduce((acc, s) => acc + s.objectivesTotal, 0)

  return {
    id: row.id,
    contestSubjectId: row.contest_subject_id,
    officialTopicId: row.official_topic_id,
    name: row.name,
    description: row.description,
    sortOrder: row.sort_order,
    priority: row.priority,
    difficulty: toDifficulty(row.difficulty),
    weight: Number(row.weight),
    completionPercent,
    hoursStudied: Number(progress?.hours_studied ?? 0),
    questionsAnswered,
    correctAnswers,
    accuracyPercent:
      questionsAnswered > 0 ? Math.round((correctAnswers / questionsAnswered) * 100) : 0,
    flashcardsCount: Number(progress?.flashcards_count ?? 0),
    lastReview: progress?.last_review ?? null,
    status,
    statusLabel: topicStatusLabel(status),
    subtopics,
    subtopicsTotal: subtopics.length,
    subtopicsDone,
    objectivesTotal,
  }
}

const SUBTOPIC_SELECT = `
  id,
  contest_topic_id,
  official_subtopic_id,
  name,
  description,
  sort_order,
  difficulty,
  estimated_minutes,
  contest_subtopic_progress (
    mastery_percent,
    hours_studied,
    questions_answered,
    correct_answers,
    flashcards_reviewed,
    objectives_completed,
    last_studied_at,
    status
  ),
  contest_learning_objectives (
    id,
    contest_subtopic_id,
    official_learning_objective_id,
    code,
    title,
    description,
    bloom_level,
    sort_order
  )
`

const TOPIC_TREE_SELECT = `
  id,
  contest_subject_id,
  official_topic_id,
  name,
  description,
  sort_order,
  priority,
  difficulty,
  weight,
  subject_progress (
    completion_percentage,
    hours_studied,
    questions_answered,
    correct_answers,
    flashcards_count,
    last_review
  ),
  contest_subtopics (
    ${SUBTOPIC_SELECT}
  )
`

/** Select enxuto p/ preload do Learning Engine (sem objetivos). */
const SUBTOPIC_SUMMARY_SELECT = `
  id,
  contest_topic_id,
  official_subtopic_id,
  name,
  description,
  sort_order,
  difficulty,
  estimated_minutes,
  contest_subtopic_progress (
    mastery_percent,
    hours_studied,
    questions_answered,
    correct_answers,
    flashcards_reviewed,
    objectives_completed,
    last_studied_at,
    status
  )
`

export const knowledgeRepository = {
  async ensureContestTopics(userContestId: string): Promise<void> {
    return subjectsRepository.ensureContestTopics(userContestId)
  },

  /**
   * Leitura pura — não chama ensure.
   * Árvore oficial provisionada em `start_studying_position` / `listMatters`.
   */
  async listTopicTrees(
    contestSubjectId: string,
    userId?: string,
  ): Promise<ContestTopicTree[]> {
    const uid = await requireUserId(userId)
    const supabase = createClient()

    const { data, error } = await supabase
      .from('contest_topics')
      .select(TOPIC_TREE_SELECT)
      .eq('contest_subject_id', contestSubjectId)
      .eq('subject_progress.user_id', uid)
      .eq('contest_subtopics.contest_subtopic_progress.user_id', uid)
      .order('sort_order', { ascending: true })
      .order('name', { ascending: true })

    if (error) throw error
    return ((data as TopicTreeRow[] | null) ?? []).map(mapTopicTree)
  },

  async getTopicTree(topicId: string, userId?: string): Promise<ContestTopicTree | null> {
    const uid = await requireUserId(userId)
    const supabase = createClient()

    const { data, error } = await supabase
      .from('contest_topics')
      .select(TOPIC_TREE_SELECT)
      .eq('id', topicId)
      .eq('subject_progress.user_id', uid)
      .eq('contest_subtopics.contest_subtopic_progress.user_id', uid)
      .maybeSingle()

    if (error) throw error
    if (!data) return null
    return mapTopicTree(data as TopicTreeRow)
  },

  /** Lista subassuntos direto — evita overfetch da árvore completa do tópico. */
  async listSubtopics(topicId: string, userId?: string): Promise<ContestSubtopic[]> {
    const uid = await requireUserId(userId)
    const supabase = createClient()

    const { data, error } = await supabase
      .from('contest_subtopics')
      .select(SUBTOPIC_SELECT)
      .eq('contest_topic_id', topicId)
      .eq('contest_subtopic_progress.user_id', uid)
      .order('sort_order', { ascending: true })
      .order('name', { ascending: true })

    if (error) throw error
    return ((data as SubtopicRow[] | null) ?? []).map(mapSubtopic)
  },

  /**
   * Batch p/ Learning Engine — uma query para N tópicos (elimina N+1).
   * Retorna mapa topicId → subassuntos (sem objetivos; LE não usa).
   */
  async listSubtopicsByTopicIds(
    topicIds: string[],
    userId?: string,
  ): Promise<Record<string, ContestSubtopic[]>> {
    const uniqueIds = [...new Set(topicIds.filter(Boolean))]
    const result: Record<string, ContestSubtopic[]> = {}
    for (const id of uniqueIds) result[id] = []
    if (uniqueIds.length === 0) return result

    const uid = await requireUserId(userId)
    const supabase = createClient()

    const { data, error } = await supabase
      .from('contest_subtopics')
      .select(SUBTOPIC_SUMMARY_SELECT)
      .in('contest_topic_id', uniqueIds)
      .eq('contest_subtopic_progress.user_id', uid)
      .order('sort_order', { ascending: true })
      .order('name', { ascending: true })

    if (error) throw error

    for (const row of (data as SubtopicRow[] | null) ?? []) {
      const mapped = mapSubtopic({ ...row, contest_learning_objectives: [] })
      const bucket = result[row.contest_topic_id] ?? (result[row.contest_topic_id] = [])
      bucket.push(mapped)
    }

    return result
  },

  async getSubtopic(subtopicId: string, userId?: string): Promise<ContestSubtopic | null> {
    const uid = await requireUserId(userId)
    const supabase = createClient()

    const { data, error } = await supabase
      .from('contest_subtopics')
      .select(SUBTOPIC_SELECT)
      .eq('id', subtopicId)
      .eq('contest_subtopic_progress.user_id', uid)
      .maybeSingle()

    if (error) throw error
    if (!data) return null
    return mapSubtopic(data as SubtopicRow)
  },

  async listObjectives(
    subtopicId: string,
    userId?: string,
  ): Promise<ContestLearningObjective[]> {
    const subtopic = await this.getSubtopic(subtopicId, userId)
    return subtopic?.objectives ?? []
  },
}
