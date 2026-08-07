import { intelligencePort } from '@/learning_engine/internal/intelligence.port'
import { knowledgePort } from '@/learning_engine/internal/knowledge.port'
import { createClient } from '@/lib/supabase/client'
import { requireUserId } from '@/lib/supabase/require-user'
import { LEARNING_ENGINE_REPO_TTL_MS } from '@/lib/react-query/cache-policy'
import type {
  LearningEngineSnapshot,
  LearningMetricsRow,
  RecommendationKind,
  RecommendationStatus,
} from '@/learning_engine/types'
import { todayIsoDate } from '@/learning_engine/utils'
import {
  invalidateLearningEngineSnapshotCache,
  loadWithPersonalizedSnapshotCache,
} from './snapshot-cache'

/** Preload único — todos os consumidores compartilham o mesmo snapshot. */
export const LEARNING_ENGINE_SNAPSHOT_PRELOAD = 8
const SNAPSHOT_TTL_MS = LEARNING_ENGINE_REPO_TTL_MS

export {
  clearLearningEngineSnapshotCache,
  invalidateLearningEngineSnapshotCache,
  isValidPersonalizedCacheUserId,
  buildPersonalizedSnapshotCacheKey,
} from './snapshot-cache'

type ProfileRow = {
  full_name: string | null
  streak_current: number | null
}

type DailyStatsRow = {
  day: string
  study_seconds: number | null
  questions_answered: number | null
  flashcards_reviewed: number | null
}

export type RecommendationRow = {
  id: string
  status: string
  kind: string
  matter_name: string | null
  topic_name: string | null
  subtopic_name: string | null
  recommended_minutes: number | null
  recommended_questions: number | null
  recommended_flashcards: number | null
  contest_subject_id: string | null
  contest_topic_id: string | null
  contest_subtopic_id: string | null
  priority_score: number | null
  reason: string | null
  recommendation_date: string | null
  created_at: string | null
  payload: Record<string, unknown> | null
}

function daysAgoIso(days: number, now = new Date()): string {
  const d = new Date(now)
  d.setUTCDate(d.getUTCDate() - days)
  return d.toISOString().slice(0, 10)
}

async function loadSnapshotUncached(
  userContestId?: string | null,
  userId?: string,
  preloadSubtopicsForTop = LEARNING_ENGINE_SNAPSHOT_PRELOAD,
): Promise<LearningEngineSnapshot> {
    const intelligence = await intelligencePort.loadSnapshot(userContestId, userId)
    const uid = intelligence.userId
    const supabase = createClient()
    const day = todayIsoDate()

    const [profileResult, todayStatsResult, recentStatsResult, missionResult] =
      await Promise.all([
        supabase
          .from('profiles')
          .select('full_name, streak_current')
          .eq('id', uid)
          .maybeSingle(),
        supabase
          .from('user_daily_stats')
          .select('day, study_seconds, questions_answered, flashcards_reviewed')
          .eq('user_id', uid)
          .eq('day', day)
          .maybeSingle(),
        supabase
          .from('user_daily_stats')
          .select('day, study_seconds')
          .eq('user_id', uid)
          .gte('day', daysAgoIso(13))
          .order('day', { ascending: false }),
        supabase
          .from('study_recommendations_user')
          .select('id, status, kind')
          .eq('user_id', uid)
          .eq('user_contest_id', intelligence.contest.userContestId)
          .eq('recommendation_date', day)
          .eq('kind', 'daily_mission')
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle(),
      ])

    if (profileResult.error) throw profileResult.error
    if (todayStatsResult.error) throw todayStatsResult.error
    if (recentStatsResult.error) throw recentStatsResult.error
    // Tabela pode ainda não existir em ambientes sem migration — ignore gracefully
    const missionStatus =
      missionResult.error && missionResult.error.code === '42P01'
        ? null
        : missionResult.error
          ? null
          : ((missionResult.data as { status: string } | null)?.status as
              | RecommendationStatus
              | null) ?? null

    const profile = profileResult.data as ProfileRow | null
    const todayStats = todayStatsResult.data as DailyStatsRow | null
    const recent = (recentStatsResult.data as DailyStatsRow[] | null) ?? []
    const studiedDaysLast14 = recent.filter((r) => (r.study_seconds ?? 0) > 0).length

    const matters = intelligence.matters.map((m) => ({
      id: m.id,
      name: m.name,
      weight: m.weight,
      priority: m.priority,
      isEnabled: m.isEnabled,
      progressPercent: m.progressPercent,
      hoursStudied: m.hoursStudied,
      questionsAnswered: m.questionsAnswered,
      correctAnswers: m.correctAnswers,
      accuracyPercent: m.accuracyPercent,
      lastStudiedAt: null as string | null,
    }))

    // Aproxima lastStudiedAt pelos tópicos da matéria
    for (const matter of matters) {
      const topicDates = intelligence.topics
        .filter((t) => t.contestSubjectId === matter.id && t.lastReview)
        .map((t) => t.lastReview as string)
      matter.lastStudiedAt =
        topicDates.sort().reverse()[0] ?? null
    }

    const topics = intelligence.topics.map((t) => ({
      id: t.id,
      contestSubjectId: t.contestSubjectId,
      matterName: t.matterName ?? '',
      name: t.name,
      weight: t.weight,
      priority: t.priority,
      completionPercent: t.completionPercent,
      hoursStudied: t.hoursStudied,
      questionsAnswered: t.questionsAnswered,
      correctAnswers: t.correctAnswers,
      accuracyPercent: t.accuracyPercent,
      flashcardsCount: t.flashcardsCount,
      lastReview: t.lastReview,
      estimatedMinutes: t.estimatedMinutes,
      difficulty: t.difficulty,
    }))

    const snapshot: LearningEngineSnapshot = {
      userId: uid,
      userName: profile?.full_name?.trim() || 'Estudante',
      streakDays: profile?.streak_current ?? 0,
      contest: {
        userContestId: intelligence.contest.userContestId,
        contestName: intelligence.contest.contestName,
        positionName: intelligence.contest.positionName,
        organization: intelligence.contest.organization,
        examDate: intelligence.contest.examDate,
        daysRemaining: intelligence.contest.daysRemaining,
        dailyGoalMinutes: intelligence.contest.dailyGoalMinutes,
        daysPerWeek: intelligence.contest.daysPerWeek,
        experienceLevel: intelligence.contest.experienceLevel,
      },
      matters,
      topics,
      subtopicsByTopicId: {},
      today: {
        date: day,
        studySeconds: todayStats?.study_seconds ?? 0,
        questionsAnswered: todayStats?.questions_answered ?? 0,
        flashcardsReviewed: todayStats?.flashcards_reviewed ?? 0,
        dailyGoalMinutes: intelligence.contest.dailyGoalMinutes,
        missionStatus,
      },
      recentStudyDays: studiedDaysLast14,
      studiedDaysLast14,
    }

    const topTopicIds = [...topics]
      .sort((a, b) => a.completionPercent - b.completionPercent)
      .slice(0, preloadSubtopicsForTop)
      .map((t) => t.id)

    if (topTopicIds.length > 0) {
      try {
        const byTopic = await knowledgePort.listSubtopicsByTopicIds(topTopicIds, uid)
        for (const topicId of topTopicIds) {
          const subtopics = byTopic[topicId] ?? []
          snapshot.subtopicsByTopicId[topicId] = subtopics.map((s) => ({
            id: s.id,
            name: s.name,
            masteryPercent: s.masteryPercent,
            hoursStudied: s.hoursStudied,
            questionsAnswered: s.questionsAnswered,
            correctAnswers: s.correctAnswers,
            accuracyPercent: s.accuracyPercent,
            flashcardsReviewed: s.flashcardsReviewed,
            lastStudiedAt: s.lastStudiedAt,
            estimatedMinutes: s.estimatedMinutes,
          }))
        }
      } catch {
        for (const topicId of topTopicIds) {
          snapshot.subtopicsByTopicId[topicId] = []
        }
      }
    }

    return snapshot
}

export const learningEngineRepository = {
  invalidateSnapshotCache: invalidateLearningEngineSnapshotCache,

  /**
   * Snapshot único do Learning Engine.
   * Coalesce requisições concorrentes e reutiliza resultado por TTL curto.
   * O preload de subassuntos é padronizado para todos os consumidores.
   */
  async loadSnapshot(
    userContestId?: string | null,
    userId?: string,
    _options?: { preloadSubtopicsForTop?: number },
  ): Promise<LearningEngineSnapshot> {
    return loadWithPersonalizedSnapshotCache(
      userContestId,
      userId,
      () =>
        loadSnapshotUncached(
          userContestId,
          userId,
          LEARNING_ENGINE_SNAPSHOT_PRELOAD,
        ),
      SNAPSHOT_TTL_MS,
    )
  },

  async upsertLearningMetrics(
    userContestId: string,
    metrics: LearningMetricsRow,
    userId?: string,
  ): Promise<void> {
    const uid = await requireUserId(userId)
    const supabase = createClient()
    const day = todayIsoDate()

    const { error } = await supabase.from('learning_metrics').upsert(
      {
        user_id: uid,
        user_contest_id: userContestId,
        metric_date: day,
        preparation_index: metrics.preparationIndex,
        mastery_average: metrics.masteryAverage,
        daily_goal_completion: metrics.dailyGoalCompletion,
        review_completion: metrics.reviewCompletion,
        estimated_completion_date: metrics.estimatedCompletionDate,
        completion_percent: metrics.completionPercent,
        accuracy_percent: metrics.accuracyPercent,
        regularity_score: metrics.regularityScore,
        mission_completion: metrics.missionCompletion,
        days_remaining: metrics.daysRemaining,
        streak_days: metrics.streakDays,
        analysis_summary: metrics.analysisSummary,
        analysis_headline: metrics.analysisHeadline,
        strong_subjects: metrics.strongSubjects,
        weak_subjects: metrics.weakSubjects,
        recommendation_text: metrics.recommendationText,
        computed_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,user_contest_id,metric_date' },
    )

    if (error && error.code !== '42P01') throw error
  },

  async saveRecommendation(input: {
    userId?: string
    userContestId: string
    kind: RecommendationKind
    contestSubjectId?: string | null
    contestTopicId?: string | null
    contestSubtopicId?: string | null
    matterName?: string | null
    topicName?: string | null
    subtopicName?: string | null
    priorityScore?: number
    recommendedMinutes?: number | null
    recommendedQuestions?: number | null
    recommendedFlashcards?: number | null
    sortOrder?: number
    status?: RecommendationStatus
    reason?: string | null
    payload?: Record<string, unknown>
  }): Promise<string | null> {
    const uid = await requireUserId(input.userId)
    const supabase = createClient()
    const day = todayIsoDate()

    const { data, error } = await supabase
      .from('study_recommendations_user')
      .insert({
        user_id: uid,
        user_contest_id: input.userContestId,
        recommendation_date: day,
        kind: input.kind,
        contest_subject_id: input.contestSubjectId ?? null,
        contest_topic_id: input.contestTopicId ?? null,
        contest_subtopic_id: input.contestSubtopicId ?? null,
        matter_name: input.matterName ?? null,
        topic_name: input.topicName ?? null,
        subtopic_name: input.subtopicName ?? null,
        priority_score: input.priorityScore ?? 0,
        recommended_minutes: input.recommendedMinutes ?? null,
        recommended_questions: input.recommendedQuestions ?? null,
        recommended_flashcards: input.recommendedFlashcards ?? null,
        sort_order: input.sortOrder ?? 0,
        status: input.status ?? 'pending',
        reason: input.reason ?? null,
        payload: input.payload ?? {},
      })
      .select('id')
      .maybeSingle()

    if (error) {
      if (error.code === '42P01') return null
      throw error
    }
    return (data as { id: string } | null)?.id ?? null
  },

  async getTodayMissionRecommendation(
    userContestId: string,
    userId?: string,
  ): Promise<RecommendationRow | null> {
    const uid = await requireUserId(userId)
    const supabase = createClient()
    const day = todayIsoDate()

    const { data, error } = await supabase
      .from('study_recommendations_user')
      .select(
        'id, status, kind, matter_name, topic_name, subtopic_name, recommended_minutes, recommended_questions, recommended_flashcards, contest_subject_id, contest_topic_id, contest_subtopic_id, priority_score, reason, recommendation_date, created_at, payload',
      )
      .eq('user_id', uid)
      .eq('user_contest_id', userContestId)
      .eq('recommendation_date', day)
      .eq('kind', 'daily_mission')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (error) {
      if (error.code === '42P01') return null
      throw error
    }
    return (data as RecommendationRow | null) ?? null
  },

  async getRecommendationById(
    recommendationId: string,
    userId?: string,
  ): Promise<RecommendationRow | null> {
    const uid = await requireUserId(userId)
    const supabase = createClient()

    const { data, error } = await supabase
      .from('study_recommendations_user')
      .select(
        'id, status, kind, matter_name, topic_name, subtopic_name, recommended_minutes, recommended_questions, recommended_flashcards, contest_subject_id, contest_topic_id, contest_subtopic_id, priority_score, reason, recommendation_date, created_at, payload',
      )
      .eq('id', recommendationId)
      .eq('user_id', uid)
      .maybeSingle()

    if (error) {
      if (error.code === '42P01') return null
      throw error
    }
    return (data as RecommendationRow | null) ?? null
  },

  async markRecommendationStatus(
    recommendationId: string,
    status: RecommendationStatus,
    userId?: string,
  ): Promise<void> {
    const uid = await requireUserId(userId)
    const supabase = createClient()
    const { error } = await supabase
      .from('study_recommendations_user')
      .update({
        status,
        completed_at: status === 'done' ? new Date().toISOString() : null,
      })
      .eq('id', recommendationId)
      .eq('user_id', uid)

    if (error && error.code !== '42P01') throw error
  },
}
