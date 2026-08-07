import { createClient } from '@/lib/supabase/client'
import type {
  FinishContestStudySessionInput,
  SessionSource,
  StartStudySessionInput,
  StudySessionLifecycleStatus,
  StudySessionRecord,
} from '@/types'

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

type SessionRow = {
  id: string
  user_id: string
  subject_id: string | null
  topic_id: string | null
  user_contest_id?: string | null
  contest_subject_id?: string | null
  contest_topic_id?: string | null
  contest_subtopic_id?: string | null
  recommendation_id?: string | null
  source?: string | null
  title: string | null
  duration_seconds: number
  planned_duration_seconds?: number | null
  started_at: string
  ended_at: string | null
  status?: StudySessionLifecycleStatus | null
}

function mapSession(row: SessionRow): StudySessionRecord {
  const status: StudySessionLifecycleStatus =
    row.status ?? (row.ended_at ? 'completed' : 'active')
  return {
    id: row.id,
    userId: row.user_id,
    subjectId: row.subject_id,
    topicId: row.topic_id,
    userContestId: row.user_contest_id ?? null,
    contestSubjectId: row.contest_subject_id ?? null,
    contestTopicId: row.contest_topic_id ?? null,
    contestSubtopicId: row.contest_subtopic_id ?? null,
    recommendationId: row.recommendation_id ?? null,
    source: (row.source as SessionSource | null) ?? null,
    title: row.title,
    durationSeconds: row.duration_seconds,
    plannedDurationSeconds: row.planned_duration_seconds ?? null,
    startedAt: row.started_at,
    endedAt: row.ended_at,
    status,
  }
}

/**
 * Persistência de sessões no modelo Contest.
 * Não usar a tabela legada `topics` nem a RPC `finish_study_session`.
 */
export const studyRepository = {
  /**
   * Sessão ativa (ended_at null / status active) do subassunto — ou do assunto
   * quando não há subassunto.
   */
  async findActiveContestSession(input: {
    userContestId: string
    contestSubtopicId?: string | null
    contestTopicId?: string | null
  }, userId?: string): Promise<StudySessionRecord | null> {
    const id = await requireUserId(userId)
    const supabase = createClient()

    let query = supabase
      .from('study_sessions')
      .select(
        'id, user_id, subject_id, topic_id, user_contest_id, contest_subject_id, contest_topic_id, contest_subtopic_id, recommendation_id, source, title, duration_seconds, planned_duration_seconds, started_at, ended_at, status',
      )
      .eq('user_id', id)
      .eq('user_contest_id', input.userContestId)
      .eq('status', 'active')
      .is('ended_at', null)
      .order('started_at', { ascending: false })
      .limit(1)

    if (input.contestSubtopicId) {
      query = query.eq('contest_subtopic_id', input.contestSubtopicId)
    } else if (input.contestTopicId) {
      query = query
        .eq('contest_topic_id', input.contestTopicId)
        .is('contest_subtopic_id', null)
    } else {
      return null
    }

    const { data, error } = await query.maybeSingle()
    if (error) throw error
    if (!data) return null
    return mapSession(data as SessionRow)
  },

  async startContestSession(
    input: StartStudySessionInput,
    userId?: string,
  ): Promise<StudySessionRecord> {
    await requireUserId(userId)
    const supabase = createClient()

    const { data, error } = await supabase.rpc('start_contest_study_session', {
      p_user_contest_id: input.userContestId,
      p_contest_subject_id: input.contestSubjectId,
      p_contest_topic_id: input.contestTopicId ?? null,
      p_contest_subtopic_id: input.contestSubtopicId ?? null,
      p_started_at: input.startedAt,
      p_planned_minutes: input.plannedMinutes ?? null,
      p_source: input.source ?? 'manual',
      p_recommendation_id: input.recommendationId ?? null,
      p_title: input.title?.trim() || null,
      p_kind: input.kind ?? 'pomodoro',
      p_target_questions: input.targetQuestions ?? null,
      p_target_flashcards: input.targetFlashcards ?? null,
    })

    if (error) throw error
    if (!data) throw new Error('Não foi possível iniciar a sessão de estudos.')

    return mapSession(data as SessionRow)
  },

  async finishContestSession(
    input: FinishContestStudySessionInput,
    userId?: string,
  ): Promise<StudySessionRecord> {
    await requireUserId(userId)
    const supabase = createClient()

    const feedback = input.feedback
      ? {
          difficulty: input.feedback.difficulty,
          objectiveResult: input.feedback.objectiveResult,
          focusRating: input.feedback.focusRating,
          note: input.feedback.note ?? null,
          interruptionCount: input.feedback.interruptionCount ?? 0,
          questionsAnswered: input.feedback.questionsAnswered ?? 0,
          questionsCorrect: input.feedback.questionsCorrect ?? 0,
          flashcardsReviewed: input.feedback.flashcardsReviewed ?? 0,
        }
      : {}

    const { data, error } = await supabase.rpc('finish_contest_study_session', {
      p_session_id: input.sessionId,
      p_duration_seconds: input.durationSeconds,
      p_ended_at: input.endedAt ?? null,
      p_session_feedback: feedback,
      p_notes: input.notes?.trim() || input.feedback?.note?.trim() || null,
    })

    if (error) throw error
    if (!data) throw new Error('Não foi possível finalizar a sessão de estudos.')

    return mapSession(data as SessionRow)
  },
}
