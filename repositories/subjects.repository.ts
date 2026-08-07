import { LIST_MATTERS_TTL_MS } from '@/lib/react-query/cache-policy'
import { createClient } from '@/lib/supabase/client'
import { requireUserId } from '@/lib/supabase/require-user'
import { unwrapOne } from '@/lib/supabase/unwrap'
import {
  resolveTopicStatus,
  toDifficulty,
  topicStatusLabel,
} from '@/lib/subjects/mappers'
import {
  pickSubjectVisualKeys,
  resolveSubjectIcon,
  resolveSubjectTint,
} from '@/lib/subjects/visuals'
import type { ContestMatter, ContestTopic } from '@/types'

/**
 * Fonte canônica do modelo Contest (Matérias):
 * contest_subjects → contest_topics → subject_progress.
 * Join em `subjects` (catálogo) apenas para icon/tint — não é o modelo de progresso.
 */

type CatalogSubjectJoin = {
  id: string
  icon_key: string | null
  tint_key: string | null
} | null

type ProgressJoin = {
  completion_percentage: number | string
  hours_studied: number | string
  questions_answered: number
  correct_answers: number
  flashcards_count: number
  last_review: string | null
} | null

type ContestTopicRow = {
  id: string
  contest_subject_id: string
  name: string
  description: string | null
  sort_order: number
  priority: number
  difficulty: string
  weight: number | string
  subject_progress?: ProgressJoin | ProgressJoin[] | null
}

type ContestSubjectRow = {
  id: string
  user_contest_id: string
  subject_id: string | null
  name: string
  weight: number | string
  priority: number
  difficulty: string | null
  estimated_questions: number | null
  is_enabled: boolean
  progress_percent: number | string
  sort_order: number
  subjects?: CatalogSubjectJoin | CatalogSubjectJoin[]
  contest_topics?: ContestTopicRow[] | null
}

function mapProgress(raw: ProgressJoin | ProgressJoin[] | null | undefined) {
  const progress = unwrapOne(raw)
  const completionPercent = Math.round(Number(progress?.completion_percentage ?? 0))
  const questionsAnswered = Number(progress?.questions_answered ?? 0)
  const correctAnswers = Number(progress?.correct_answers ?? 0)
  const accuracyPercent =
    questionsAnswered > 0 ? Math.round((correctAnswers / questionsAnswered) * 100) : 0

  return {
    completionPercent,
    hoursStudied: Number(progress?.hours_studied ?? 0),
    questionsAnswered,
    correctAnswers,
    accuracyPercent,
    flashcardsCount: Number(progress?.flashcards_count ?? 0),
    lastReview: progress?.last_review ?? null,
  }
}

function mapTopic(row: ContestTopicRow): ContestTopic {
  const progress = mapProgress(row.subject_progress)
  const status = resolveTopicStatus(progress.completionPercent)

  return {
    id: row.id,
    contestSubjectId: row.contest_subject_id,
    name: row.name,
    description: row.description,
    sortOrder: row.sort_order,
    priority: row.priority,
    difficulty: toDifficulty(row.difficulty),
    weight: Number(row.weight),
    ...progress,
    status,
    statusLabel: topicStatusLabel(status),
  }
}

function mapMatter(row: ContestSubjectRow): ContestMatter {
  const catalog = unwrapOne(row.subjects)
  const topics = [...(row.contest_topics ?? [])]
    .sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name))
    .map(mapTopic)
  const topicsTotal = topics.length
  const topicsDone = topics.filter((t) => t.status === 'completed').length
  const hoursStudied = topics.reduce((acc, t) => acc + t.hoursStudied, 0)
  const questionsAnswered = topics.reduce((acc, t) => acc + t.questionsAnswered, 0)
  const correctAnswers = topics.reduce((acc, t) => acc + t.correctAnswers, 0)
  const flashcardsCount = topics.reduce((acc, t) => acc + t.flashcardsCount, 0)
  const accuracyPercent =
    questionsAnswered > 0 ? Math.round((correctAnswers / questionsAnswered) * 100) : 0

  const storedPercent = Math.round(Number(row.progress_percent ?? 0))
  const aggregatedPercent =
    topicsTotal > 0
      ? Math.round(topics.reduce((acc, t) => acc + t.completionPercent, 0) / topicsTotal)
      : storedPercent

  const visuals = pickSubjectVisualKeys(row.name)
  const iconKey = catalog?.icon_key ?? visuals.iconKey
  const tintKey = catalog?.tint_key ?? visuals.tintKey

  return {
    id: row.id,
    userContestId: row.user_contest_id,
    catalogSubjectId: row.subject_id,
    name: row.name,
    weight: Number(row.weight),
    priority: row.priority,
    difficulty: toDifficulty(row.difficulty),
    estimatedQuestions: row.estimated_questions,
    isEnabled: row.is_enabled,
    progressPercent: aggregatedPercent,
    sortOrder: row.sort_order,
    topicsTotal,
    topicsDone,
    hoursStudied: Math.round(hoursStudied * 10) / 10,
    questionsAnswered,
    correctAnswers,
    accuracyPercent,
    flashcardsCount,
    iconKey,
    tintKey,
    icon: resolveSubjectIcon(iconKey),
    tint: resolveSubjectTint(tintKey),
    topics,
  }
}

const TOPIC_SELECT = `
  id,
  contest_subject_id,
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
  )
`

const MATTER_SELECT = `
  id,
  user_contest_id,
  subject_id,
  name,
  weight,
  priority,
  difficulty,
  estimated_questions,
  is_enabled,
  progress_percent,
  sort_order,
  subjects (
    id,
    icon_key,
    tint_key
  ),
  contest_topics (
    ${TOPIC_SELECT}
  )
`

/**
 * Provisionamento canônico: `start_studying_position` / `ensureTopics` explícito.
 * Em leituras, `listMatters` ainda chama ensure com coalesce/TTL para concursos
 * legados — nunca em getMatter / listTopics (evita RPC duplicada no detalhe).
 */
const ENSURE_TTL_MS = 5 * 60_000
const ensureContestInFlight = new Map<string, Promise<void>>()
const ensureContestDoneAt = new Map<string, number>()
const ensureMatterInFlight = new Map<string, Promise<void>>()
const ensureMatterDoneAt = new Map<string, number>()

/**
 * Coalesce de listMatters — Subjects UI e Intelligence/LE compartilham a mesma
 * promise enquanto a janela TTL estiver ativa (keys RQ distintas).
 */
type ListMattersCacheEntry = {
  promise: Promise<ContestMatter[]>
  expiresAt: number
}

const listMattersCache = new Map<string, ListMattersCacheEntry>()

function listMattersCacheKey(userContestId: string, userId: string) {
  return `${userId}:${userContestId}`
}

/** Limpa o coalesce de ensure + listMatters (troca de concurso / refresh / progresso). */
export function invalidateSubjectsEnsureCache(
  userContestId?: string | null,
  contestSubjectId?: string | null,
): void {
  if (userContestId == null && contestSubjectId == null) {
    ensureContestInFlight.clear()
    ensureContestDoneAt.clear()
    ensureMatterInFlight.clear()
    ensureMatterDoneAt.clear()
    listMattersCache.clear()
    return
  }
  if (userContestId) {
    ensureContestInFlight.delete(userContestId)
    ensureContestDoneAt.delete(userContestId)
    for (const key of [...listMattersCache.keys()]) {
      if (key.endsWith(`:${userContestId}`)) listMattersCache.delete(key)
    }
  }
  if (contestSubjectId) {
    ensureMatterInFlight.delete(contestSubjectId)
    ensureMatterDoneAt.delete(contestSubjectId)
  }
}

export const subjectsRepository = {
  async ensureContestTopics(userContestId: string): Promise<void> {
    const now = Date.now()
    const doneAt = ensureContestDoneAt.get(userContestId)
    if (doneAt != null && now - doneAt < ENSURE_TTL_MS) return

    const inFlight = ensureContestInFlight.get(userContestId)
    if (inFlight) return inFlight

    const promise = (async () => {
      const supabase = createClient()
      const { error } = await supabase.rpc('ensure_contest_topics', {
        p_user_contest_id: userContestId,
      })
      if (error) throw error
      ensureContestDoneAt.set(userContestId, Date.now())
    })().finally(() => {
      ensureContestInFlight.delete(userContestId)
    })

    ensureContestInFlight.set(userContestId, promise)
    return promise
  },

  async ensureMatterTopics(contestSubjectId: string): Promise<void> {
    const now = Date.now()
    const doneAt = ensureMatterDoneAt.get(contestSubjectId)
    if (doneAt != null && now - doneAt < ENSURE_TTL_MS) return

    const inFlight = ensureMatterInFlight.get(contestSubjectId)
    if (inFlight) return inFlight

    const promise = (async () => {
      const supabase = createClient()
      const { error } = await supabase.rpc('ensure_contest_subject_topics', {
        p_contest_subject_id: contestSubjectId,
      })
      if (error) throw error
      ensureMatterDoneAt.set(contestSubjectId, Date.now())
    })().finally(() => {
      ensureMatterInFlight.delete(contestSubjectId)
    })

    ensureMatterInFlight.set(contestSubjectId, promise)
    return promise
  },

  async listMatters(userContestId: string, userId?: string): Promise<ContestMatter[]> {
    const uid = await requireUserId(userId)
    const cacheKey = listMattersCacheKey(userContestId, uid)
    const now = Date.now()
    const cached = listMattersCache.get(cacheKey)
    if (cached && cached.expiresAt > now) {
      return cached.promise
    }

    const promise = (async () => {
      const supabase = createClient()

      // Sync de segurança p/ concursos legados; coalesce evita RPC em todo refetch.
      await this.ensureContestTopics(userContestId)

      const { data, error } = await supabase
        .from('contest_subjects')
        .select(MATTER_SELECT)
        .eq('user_contest_id', userContestId)
        .eq('is_enabled', true)
        .eq('contest_topics.subject_progress.user_id', uid)
        .order('sort_order', { ascending: true })
        .order('name', { ascending: true })

      if (error) throw error

      return ((data as ContestSubjectRow[] | null) ?? []).map(mapMatter)
    })().catch((error) => {
      listMattersCache.delete(cacheKey)
      throw error
    })

    listMattersCache.set(cacheKey, {
      promise,
      expiresAt: now + LIST_MATTERS_TTL_MS,
    })

    return promise
  },

  /**
   * Leitura pura — não chama ensure.
   * Assuntos já provisionados em `start_studying_position` / `listMatters`.
   */
  async getMatter(contestSubjectId: string, userId?: string): Promise<ContestMatter | null> {
    const uid = await requireUserId(userId)
    const supabase = createClient()

    const { data, error } = await supabase
      .from('contest_subjects')
      .select(MATTER_SELECT)
      .eq('id', contestSubjectId)
      .eq('contest_topics.subject_progress.user_id', uid)
      .maybeSingle()

    if (error) throw error
    if (!data) return null
    return mapMatter(data as ContestSubjectRow)
  },

  async listTopics(contestSubjectId: string, userId?: string): Promise<ContestTopic[]> {
    const matter = await this.getMatter(contestSubjectId, userId)
    return matter?.topics ?? []
  },

  async getTopic(topicId: string, userId?: string): Promise<ContestTopic | null> {
    const uid = await requireUserId(userId)
    const supabase = createClient()

    const { data, error } = await supabase
      .from('contest_topics')
      .select(TOPIC_SELECT)
      .eq('id', topicId)
      .eq('subject_progress.user_id', uid)
      .maybeSingle()

    if (error) throw error
    if (!data) return null
    return mapTopic(data as ContestTopicRow)
  },
}

/** @deprecated Use `@/lib/subjects/mappers` — reexport para compatibilidade. */
export { resolveTopicStatus, topicStatusLabel } from '@/lib/subjects/mappers'
