import { createClient } from '@/lib/supabase/client'
import type {
  PracticeQueue,
  PracticeQuestion,
  PracticeSession,
  QuestionDifficulty,
  QuestionFilters,
  QuestionKind,
  QuestionOption,
  StartPracticeSessionInput,
  SubmitQuestionAttemptInput,
  SubmitQuestionAttemptResult,
} from '@/types'

type NamedJoin = { name: string } | { name: string }[] | null
type AcronymJoin = { acronym: string } | { acronym: string }[] | null

type OptionRow = {
  id: string
  letter: string
  body: string
  sort_order: number
}

type QuestionRow = {
  id: string
  subject_id: string
  topic_id: string | null
  year: number | null
  difficulty: QuestionDifficulty
  kind: QuestionKind
  stem: string
  source_label: string | null
  subjects: NamedJoin
  topics: NamedJoin
  exam_boards: AcronymJoin
  question_options: OptionRow[] | null
}

type SessionRow = {
  id: string
  subject_id: string | null
  topic_id: string | null
  title: string | null
  total_questions: number
  correct_count: number
  wrong_count: number
  skipped_count: number
  started_at: string
  finished_at: string | null
}

type SubmitRpcRow = {
  attemptId: string
  questionId: string
  selectedOptionId: string
  correctOptionId: string | null
  isCorrect: boolean
  explanation: string | null
  answeredAt: string
  session: {
    id: string
    correctCount: number
    wrongCount: number
    skippedCount: number
    totalQuestions: number
    finishedAt: string | null
  } | null
}

function unwrapOne<T>(value: T | T[] | null | undefined): T | null {
  if (!value) return null
  return Array.isArray(value) ? (value[0] ?? null) : value
}

function mapSession(row: SessionRow): PracticeSession {
  return {
    id: row.id,
    subjectId: row.subject_id,
    topicId: row.topic_id,
    title: row.title,
    totalQuestions: row.total_questions,
    correctCount: row.correct_count,
    wrongCount: row.wrong_count,
    skippedCount: row.skipped_count,
    startedAt: row.started_at,
    finishedAt: row.finished_at,
  }
}

function mapOption(row: OptionRow): QuestionOption {
  return {
    id: row.id,
    letter: row.letter.trim().toUpperCase(),
    text: row.body,
    state: 'idle',
  }
}

function mapQuestion(row: QuestionRow): PracticeQuestion {
  const subject = unwrapOne(row.subjects)
  const topic = unwrapOne(row.topics)
  const board = unwrapOne(row.exam_boards)
  const options = [...(row.question_options ?? [])]
    .sort((a, b) => a.sort_order - b.sort_order || a.letter.localeCompare(b.letter))
    .map(mapOption)

  return {
    id: row.id,
    subjectId: row.subject_id,
    subjectName: subject?.name ?? 'Matéria',
    topicId: row.topic_id,
    topicName: topic?.name ?? null,
    examBoard: board?.acronym ?? null,
    year: row.year,
    sourceLabel: row.source_label,
    difficulty: row.difficulty,
    kind: row.kind,
    stem: row.stem,
    options,
  }
}

async function requireUserId(userId?: string): Promise<string> {
  if (userId) return userId

  const supabase = createClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error) throw error
  if (!user) throw new Error('Usuário não autenticado.')
  return user.id
}

async function listActiveQuestions(
  uid: string,
  filters?: QuestionFilters,
): Promise<PracticeQuestion[]> {
  const supabase = createClient()
  const limit = Math.min(Math.max(filters?.limit ?? 20, 1), 50)

  let query = supabase
    .from('questions')
    .select(
      `
      id,
      subject_id,
      topic_id,
      year,
      difficulty,
      kind,
      stem,
      source_label,
      subjects ( name ),
      topics ( name ),
      exam_boards ( acronym ),
      question_options ( id, letter, body, sort_order )
    `,
    )
    .eq('is_active', true)
    .order('created_at', { ascending: true })
    .limit(limit * 3)

  if (filters?.subjectId) {
    query = query.eq('subject_id', filters.subjectId)
  }
  if (filters?.topicId) {
    query = query.eq('topic_id', filters.topicId)
  }

  const { data, error } = await query
  if (error) throw error

  let rows = (data as QuestionRow[] | null) ?? []

  if (filters?.unansweredOnly !== false) {
    const { data: attempts, error: attemptsError } = await supabase
      .from('question_attempts')
      .select('question_id')
      .eq('user_id', uid)

    if (attemptsError) throw attemptsError

    const answered = new Set((attempts ?? []).map((row) => row.question_id as string))
    const unanswered = rows.filter((row) => !answered.has(row.id))
    // Se o usuário já resolveu tudo do filtro, reinicia o ciclo com o banco completo.
    rows = unanswered.length > 0 ? unanswered : rows
  }

  // Embaralha de forma estável o suficiente para a sessão atual.
  for (let i = rows.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[rows[i], rows[j]] = [rows[j], rows[i]]
  }

  return rows.slice(0, limit).map(mapQuestion)
}

export const questionsService = {
  async listQueue(filters?: QuestionFilters, userId?: string): Promise<PracticeQuestion[]> {
    const uid = await requireUserId(userId)
    return listActiveQuestions(uid, {
      unansweredOnly: true,
      ...filters,
    })
  },

  async startSession(
    input: StartPracticeSessionInput = {},
    userId?: string,
  ): Promise<PracticeQueue> {
    const uid = await requireUserId(userId)
    const supabase = createClient()
    const limit = input.limit ?? 20

    const questions = await listActiveQuestions(uid, {
      subjectId: input.subjectId,
      topicId: input.topicId,
      limit,
      unansweredOnly: input.unansweredOnly ?? true,
    })

    const { data, error } = await supabase.rpc('start_practice_session', {
      p_subject_id: input.subjectId ?? null,
      p_topic_id: input.topicId ?? null,
      p_title: input.title ?? 'Bloco de questões',
      p_total_questions: questions.length,
    })

    if (error) throw error
    if (!data) throw new Error('Não foi possível iniciar a sessão de questões.')

    return {
      session: mapSession(data as SessionRow),
      questions,
    }
  },

  async submitAttempt(
    input: SubmitQuestionAttemptInput,
    userId?: string,
  ): Promise<SubmitQuestionAttemptResult> {
    await requireUserId(userId)
    const supabase = createClient()

    const { data, error } = await supabase.rpc('submit_question_attempt', {
      p_question_id: input.questionId,
      p_selected_option_id: input.selectedOptionId,
      p_practice_session_id: input.practiceSessionId ?? null,
      p_time_spent_seconds: input.timeSpentSeconds ?? null,
      p_user_contest_id: input.userContestId ?? null,
      p_contest_topic_id: input.contestTopicId ?? null,
      p_contest_subtopic_id: input.contestSubtopicId ?? null,
    })

    if (error) throw error
    if (!data) throw new Error('Não foi possível registrar a resposta.')

    const row = data as SubmitRpcRow
    return {
      attemptId: row.attemptId,
      questionId: row.questionId,
      selectedOptionId: row.selectedOptionId,
      correctOptionId: row.correctOptionId,
      isCorrect: Boolean(row.isCorrect),
      explanation: row.explanation,
      answeredAt: row.answeredAt,
      session: row.session
        ? {
            id: row.session.id,
            correctCount: row.session.correctCount,
            wrongCount: row.session.wrongCount,
            skippedCount: row.session.skippedCount,
            totalQuestions: row.session.totalQuestions,
            finishedAt: row.session.finishedAt,
          }
        : null,
    }
  },

  async finishSession(sessionId: string, userId?: string): Promise<PracticeSession> {
    await requireUserId(userId)
    const supabase = createClient()

    const { data, error } = await supabase.rpc('finish_practice_session', {
      p_practice_session_id: sessionId,
    })

    if (error) throw error
    if (!data) throw new Error('Não foi possível finalizar a sessão.')
    return mapSession(data as SessionRow)
  },
}
