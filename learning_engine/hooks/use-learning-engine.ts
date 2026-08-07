'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '@/modules/auth'
import { useActiveContest } from '@/modules/contests'
import { learningEngineKeys } from '@/lib/react-query/query-keys'
import {
  LEARNING_ENGINE_STALE_MS,
  STRUCTURAL_STALE_MS,
} from '@/lib/react-query/cache-policy'
import { invalidateAfterLearningUpdate } from '@/lib/react-query/invalidate-learning-engine'
import { learningEngineService } from '@/learning_engine/services'
import {
  buildAiContextFromMentor,
  buildMindMapContext,
  buildReviewContextFromMentor,
} from '@/learning_engine/utils'
import type { MindMapViewMode } from '@/types/mindmap'
import { useContestTopicTree, useContestMatters } from '@/modules/subjects/hooks'
import { useMemo } from 'react'
import type {
  FinishContestStudySessionInput,
  StatisticsPeriod,
  StudyTimerSelection,
} from '@/types'

function useLearningEngineScope() {
  const { user, isAuthenticated } = useAuth()
  const { activeContest } = useActiveContest()
  return {
    userId: user?.id,
    contestId: activeContest?.id,
    enabled: Boolean(isAuthenticated && user?.id && activeContest?.id),
  }
}

/**
 * LE-12 / PR-S2-02 — Sessão de estudo ativa no escopo (assunto/subassunto).
 * Descoberta exclusiva via Learning Engine (elimina BP-03).
 * Ownership: learningEngineKeys.activeSession.
 */
export function useActiveLearningSession(input: {
  contestSubtopicId?: string | null
  contestTopicId?: string | null
}) {
  const { user, isAuthenticated } = useAuth()
  const { activeContest } = useActiveContest()
  const userId = user?.id
  const contestId = activeContest?.id
  const scopeId = input.contestSubtopicId || input.contestTopicId || 'none'

  return useQuery({
    queryKey: learningEngineKeys.activeSession(
      userId!,
      contestId ?? 'none',
      scopeId,
    ),
    queryFn: () =>
      learningEngineService.getActiveSession(
        {
          userContestId: contestId!,
          contestSubtopicId: input.contestSubtopicId,
          contestTopicId: input.contestTopicId,
        },
        userId,
      ),
    enabled:
      Boolean(isAuthenticated && userId && contestId) &&
      Boolean(input.contestSubtopicId || input.contestTopicId),
    staleTime: STRUCTURAL_STALE_MS,
  })
}

/**
 * LE-06 — Mentor Slice oficial (API pública principal).
 * Uma única query React Query; composição no LearningEngineService.
 * Ownership: learningEngineKeys.mentorSlice.
 */
export function useMentorSlice() {
  const { user, isAuthenticated } = useAuth()
  const { activeContest } = useActiveContest()
  const userId = user?.id
  const contestId = activeContest?.id
  // Fail closed: sem userId válido a query não dispara (sem chave anonymous/session/default).
  const enabled = Boolean(isAuthenticated && userId)

  return useQuery({
    queryKey: learningEngineKeys.mentorSlice(
      userId!,
      contestId ?? 'none',
    ),
    queryFn: () => learningEngineService.getMentorSlice(contestId, userId!),
    enabled,
    staleTime: LEARNING_ENGINE_STALE_MS,
  })
}

/**
 * LE-07 — AI Context oficial via Mentor Slice (select, sem consulta duplicada).
 */
export function useAiContext() {
  const { user, isAuthenticated } = useAuth()
  const { activeContest } = useActiveContest()
  const userId = user?.id
  const contestId = activeContest?.id
  const enabled = Boolean(isAuthenticated && userId)

  return useQuery({
    queryKey: learningEngineKeys.mentorSlice(
      userId!,
      contestId ?? 'none',
    ),
    queryFn: () => learningEngineService.getMentorSlice(contestId, userId!),
    select: (mentor) => buildAiContextFromMentor(mentor),
    enabled,
    staleTime: LEARNING_ENGINE_STALE_MS,
  })
}

/**
 * LE-08 — Mind Map Context oficial.
 * Reutiliza Mentor Slice + árvore do Assunto (subjects).
 */
export function useMindMapContext(
  topicId: string,
  mode: MindMapViewMode = 'progress',
) {
  const mentorQuery = useMentorSlice()
  const topicTreeQuery = useContestTopicTree(topicId)
  const mattersQuery = useContestMatters()

  const data = useMemo(() => {
    if (!mentorQuery.data) return undefined
    return buildMindMapContext({
      mentor: mentorQuery.data,
      topicTree: topicTreeQuery.data ?? null,
      mode,
      matters: mattersQuery.data?.map((m) => ({
        id: m.id,
        name: m.name,
        progressPercent: m.progressPercent,
        isEnabled: m.isEnabled,
        sortOrder: m.sortOrder,
      })),
    })
  }, [mentorQuery.data, topicTreeQuery.data, mattersQuery.data, mode])

  const isLoading =
    mentorQuery.isLoading ||
    topicTreeQuery.isLoading ||
    (Boolean(topicId) && !topicTreeQuery.data && topicTreeQuery.isFetching)

  const isError =
    mentorQuery.isError || topicTreeQuery.isError || mattersQuery.isError

  return {
    data,
    isLoading,
    isError,
    isFetching:
      mentorQuery.isFetching ||
      topicTreeQuery.isFetching ||
      mattersQuery.isFetching,
    mentorQuery,
    topicTreeQuery,
    /** Alias de documentação: learningEngineKeys.mindMapContext */
    queryKey: learningEngineKeys.mindMapContext,
  }
}

/**
 * LE-09 — Review Context oficial via Mentor Slice (select, sem consulta duplicada).
 * Camada de tópicos do Review Schedule (critical / today / upcoming).
 */
export function useReviewContext() {
  const { user, isAuthenticated } = useAuth()
  const { activeContest } = useActiveContest()
  const userId = user?.id
  const contestId = activeContest?.id
  const enabled = Boolean(isAuthenticated && userId)

  return useQuery({
    queryKey: learningEngineKeys.mentorSlice(
      userId!,
      contestId ?? 'none',
    ),
    queryFn: () => learningEngineService.getMentorSlice(contestId, userId!),
    select: (mentor) => buildReviewContextFromMentor(mentor),
    enabled,
    staleTime: LEARNING_ENGINE_STALE_MS,
  })
}

/**
 * LE-12 / PR-S2-04 — Fila de flashcards due (Review Schedule — cards SRS).
 * Descoberta exclusiva via Learning Engine (elimina BP-06).
 * Ownership: learningEngineKeys.dueFlashcards.
 * CRUD de decks/cards permanece em `@/modules/flashcards`.
 */
export function useDueFlashcards(
  deckId?: string | null,
  options?: { enabled?: boolean },
) {
  const { user, isAuthenticated } = useAuth()
  const { activeContest } = useActiveContest()
  const userId = user?.id
  const contestId = activeContest?.id
  const queryEnabled =
    Boolean(isAuthenticated && userId) && (options?.enabled ?? true)

  return useQuery({
    queryKey: learningEngineKeys.dueFlashcards(
      userId ?? 'anonymous',
      contestId ?? 'none',
      deckId ?? undefined,
    ),
    queryFn: () =>
      learningEngineService.listDueFlashcards(userId, {
        deckId: deckId ?? undefined,
        userContestId: contestId,
      }),
    enabled: queryEnabled,
  })
}

function useStatisticsScope() {
  const { user, isAuthenticated } = useAuth()
  const { activeContest } = useActiveContest()
  return {
    userId: user?.id,
    contestId: activeContest?.id,
    enabled: Boolean(isAuthenticated && user?.id),
  }
}

/**
 * LE-12 / PR-S2-07 — Resumo agregado Statistics (elimina BP-09).
 * Ownership: learningEngineKeys.statisticsSummary.
 * Streak / meta diária: mesma SoT do Mentor Slice (snapshot).
 */
export function useStatisticsSummary(period: StatisticsPeriod = 'week') {
  const { userId, contestId, enabled } = useStatisticsScope()

  return useQuery({
    queryKey: learningEngineKeys.statisticsSummary(
      userId ?? 'anonymous',
      period,
      contestId ?? 'none',
    ),
    queryFn: () =>
      learningEngineService.getStatisticsSummary(period, contestId, userId),
    enabled,
  })
}

/**
 * LE-12 / PR-S2-07 — Horas da semana (chart Statistics).
 * Ownership: learningEngineKeys.statisticsWeekHours.
 */
export function useWeekHours() {
  const { userId, contestId, enabled } = useStatisticsScope()

  return useQuery({
    queryKey: learningEngineKeys.statisticsWeekHours(
      userId ?? 'anonymous',
      contestId ?? 'none',
    ),
    queryFn: () =>
      learningEngineService.getStatisticsWeekHours(contestId, userId),
    enabled,
  })
}

/**
 * LE-12 / PR-S2-07 — Acurácia por matéria no período.
 * Ownership: learningEngineKeys.statisticsAccuracyBySubject.
 */
export function useAccuracyBySubject(period: StatisticsPeriod = 'week') {
  const { userId, contestId, enabled } = useStatisticsScope()

  return useQuery({
    queryKey: learningEngineKeys.statisticsAccuracyBySubject(
      userId ?? 'anonymous',
      period,
      contestId ?? 'none',
    ),
    queryFn: () =>
      learningEngineService.getStatisticsAccuracyBySubject(
        period,
        contestId,
        userId,
      ),
    enabled,
  })
}

/** Mutations internas usadas por useSessionSlice (não exportadas na API pública). */

export function useStartStudySession() {
  const { userId } = useLearningEngineScope()

  return useMutation({
    mutationFn: (selection: StudyTimerSelection) =>
      learningEngineService.startOrResumeStudySession(selection, userId),
  })
}

export function useLaunchStudyFromContent() {
  const { userId, contestId } = useLearningEngineScope()

  return useMutation({
    mutationFn: (intent: {
      contestSubjectId: string
      contestTopicId: string
      contestSubtopicId: string
    }) => {
      if (!contestId) {
        throw new Error('Selecione um concurso ativo para estudar.')
      }
      return learningEngineService.launchFromContent({
        userContestId: contestId,
        contestSubjectId: intent.contestSubjectId,
        contestTopicId: intent.contestTopicId,
        contestSubtopicId: intent.contestSubtopicId,
        userId,
      })
    },
  })
}

export function useCompleteStudySession() {
  const { userId, contestId } = useLearningEngineScope()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: {
      finish: FinishContestStudySessionInput
      selection: StudyTimerSelection
      practiceMetrics?: {
        questionsAnswered: number
        questionsCorrect: number
        flashcardsReviewed: number
      }
    }) =>
      learningEngineService.completeStudySession({
        finish: input.finish,
        selection: input.selection,
        userContestId: contestId!,
        userId,
        practiceMetrics: input.practiceMetrics,
      }),
    onSuccess: async (_data, variables) => {
      if (!userId || !contestId) return
      await invalidateAfterLearningUpdate(queryClient, {
        userId,
        contestId,
        extras: {
          study: true,
          subjectsScope: {
            contestSubjectId: variables.selection.contestSubjectId,
            topicId: variables.selection.contestTopicId,
            subtopicId: variables.selection.contestSubtopicId,
          },
        },
      })
    },
  })
}

export function usePauseDailyMission() {
  const { userId, contestId } = useLearningEngineScope()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (recommendationId: string) =>
      learningEngineService.pauseMission(recommendationId, userId),
    onSuccess: async () => {
      if (!userId) return
      await invalidateAfterLearningUpdate(queryClient, { userId, contestId })
    },
  })
}

export function useResumeDailyMission() {
  const { userId, contestId } = useLearningEngineScope()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (recommendationId: string) =>
      learningEngineService.resumeMission(recommendationId, userId),
    onSuccess: async () => {
      if (!userId) return
      await invalidateAfterLearningUpdate(queryClient, { userId, contestId })
    },
  })
}
