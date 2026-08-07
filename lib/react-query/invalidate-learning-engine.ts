import {
  flashcardsKeys,
  learningEngineKeys,
  studyKeys,
} from '@/lib/react-query/query-keys'
import { invalidateSubjectsProgress } from '@/lib/react-query/invalidate-subjects-progress'
import { learningEngineService } from '@/learning_engine'
import type { QueryClient } from '@tanstack/react-query'

export type InvalidateLearningEngineExtras = {
  /**
   * Aceito por compatibilidade — `learningEngineKeys.all` já cobre
   * `statisticsSummary` / `weekHours` / `accuracyBySubject`.
   */
  statistics?: boolean
  /** Invalida namespace residual `studyKeys.all` (sessão Contest). */
  study?: boolean
  /** flashcardsKeys (CRUD de decks/cards) + dueFlashcards. */
  flashcards?: boolean
  flashcardDeckId?: string
  /** Escopo Contest para subjects/knowledge. */
  subjectsScope?: {
    contestSubjectId?: string | null
    topicId?: string | null
    subtopicId?: string | null
  }
}

/**
 * LE-03 / LE-12 — Invalidação React Query oficial após updateLearningState().
 * Dashboard UI lê Mentor Slice (`learningEngineKeys`) — PR-S2-05.
 * Statistics / due / activeSession: ownership exclusivo de `learningEngineKeys`.
 */
export async function invalidateAfterLearningUpdate(
  queryClient: QueryClient,
  input: {
    userId: string
    contestId?: string | null
    extras?: InvalidateLearningEngineExtras
  },
) {
  const { userId, contestId, extras } = input
  const cid = contestId ?? 'none'

  learningEngineService.invalidateSnapshotCache(contestId, userId)

  const tasks: Promise<unknown>[] = [
    queryClient.invalidateQueries({ queryKey: learningEngineKeys.all }),
    invalidateSubjectsProgress(queryClient, userId, cid, extras?.subjectsScope),
  ]

  // extras.statistics: coberto por learningEngineKeys.all (PR-S2-08)

  if (extras?.study) {
    tasks.push(queryClient.invalidateQueries({ queryKey: studyKeys.all }))
  }

  if (extras?.flashcards) {
    tasks.push(
      queryClient.invalidateQueries({
        queryKey: flashcardsKeys.decks(userId, cid),
      }),
      queryClient.invalidateQueries({
        queryKey: learningEngineKeys.dueFlashcards(userId, cid),
      }),
      queryClient.invalidateQueries({ queryKey: flashcardsKeys.all }),
    )
    if (extras.flashcardDeckId) {
      tasks.push(
        queryClient.invalidateQueries({
          queryKey: flashcardsKeys.cards(extras.flashcardDeckId),
        }),
        queryClient.invalidateQueries({
          queryKey: learningEngineKeys.dueFlashcards(
            userId,
            cid,
            extras.flashcardDeckId,
          ),
        }),
      )
    }
  }

  await Promise.all(tasks)
}
