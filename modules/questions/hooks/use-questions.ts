'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '@/modules/auth'
import { useActiveContest } from '@/modules/contests'
import { questionsKeys, invalidateAfterLearningUpdate } from '@/lib/react-query'
import { questionsService } from '@/services/questions.service'
import { learningEngineService } from '@/learning_engine'
import type { StartPracticeSessionInput, SubmitQuestionAttemptInput } from '@/types'

function useQuestionsScope() {
  const { user, isAuthenticated } = useAuth()
  const { activeContest } = useActiveContest()
  return {
    userId: user?.id,
    contestId: activeContest?.id,
    enabled: Boolean(isAuthenticated && user?.id),
  }
}

/**
 * BP-08 / PR-S2-08 — Questions é bounded practice domain.
 * `startSession` permanece no módulo; tentativas passam pelo LE (`submitQuestionAttempt`).
 * Ver `implementation/sprint_2/ADR_S2_08_BOUNDED_EXCEPTIONS.md`.
 */
export function usePracticeSession(input: StartPracticeSessionInput = {}) {
  const { userId, contestId, enabled } = useQuestionsScope()
  const subjectKey = input.subjectId ?? null

  return useQuery({
    queryKey: questionsKeys.session(userId ?? 'anonymous', contestId ?? 'none', subjectKey),
    queryFn: () => questionsService.startSession(input, userId),
    enabled,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  })
}

export function useSubmitQuestionAttempt() {
  const { userId, contestId } = useQuestionsScope()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: SubmitQuestionAttemptInput) =>
      learningEngineService.submitQuestionAttempt(
        {
          ...input,
          userContestId: input.userContestId ?? contestId ?? null,
        },
        userId,
      ),
    onSuccess: async () => {
      if (!userId) return
      await invalidateAfterLearningUpdate(queryClient, {
        userId,
        contestId,
        extras: { statistics: true },
      })
    },
  })
}

export function useFinishPracticeSession() {
  const { userId, contestId } = useQuestionsScope()
  const queryClient = useQueryClient()

  /**
   * LE-11 — Exceção documentada do pipeline:
   * `finishSession` NÃO chama `updateLearningState()`.
   * Cada tentativa já passou por `submitQuestionAttempt` → `updateLearningState`.
   * Aqui apenas fecha a sessão de prática e invalida o cache RQ.
   */
  return useMutation({
    mutationFn: (sessionId: string) => questionsService.finishSession(sessionId, userId),
    onSuccess: async () => {
      if (!userId) return
      await invalidateAfterLearningUpdate(queryClient, {
        userId,
        contestId,
        extras: { statistics: true },
      })
    },
  })
}

export function useRestartPracticeSession(input: StartPracticeSessionInput = {}) {
  const { userId, contestId } = useQuestionsScope()
  const queryClient = useQueryClient()
  const subjectKey = input.subjectId ?? null

  return useMutation({
    mutationFn: () => questionsService.startSession(input, userId),
    onSuccess: async (queue) => {
      if (!userId) return
      queryClient.setQueryData(
        questionsKeys.session(userId, contestId ?? 'none', subjectKey),
        queue,
      )
      await invalidateAfterLearningUpdate(queryClient, {
        userId,
        contestId,
        extras: { statistics: true },
      })
    },
  })
}
