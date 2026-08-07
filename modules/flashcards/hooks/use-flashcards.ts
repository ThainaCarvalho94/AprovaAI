'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '@/modules/auth'
import { useActiveContest } from '@/modules/contests'
import { flashcardsKeys, invalidateAfterLearningUpdate } from '@/lib/react-query'
import { flashcardsService } from '@/services/flashcards.service'
import { learningEngineService } from '@/learning_engine'
import type {
  CreateFlashcardDeckInput,
  ReviewFlashcardInput,
  UpdateFlashcardDeckInput,
} from '@/types'

function useFlashcardsScope() {
  const { user, isAuthenticated } = useAuth()
  const { activeContest } = useActiveContest()
  return {
    userId: user?.id,
    contestId: activeContest?.id,
    enabled: Boolean(isAuthenticated && user?.id),
  }
}

export function useFlashcardDecks() {
  const { userId, contestId, enabled } = useFlashcardsScope()

  return useQuery({
    queryKey: flashcardsKeys.decks(userId ?? 'anonymous', contestId ?? 'none'),
    queryFn: () => flashcardsService.listDecks(userId, contestId),
    enabled,
  })
}

export function useFlashcardCards(deckId: string | null) {
  const { userId, enabled } = useFlashcardsScope()

  return useQuery({
    queryKey: flashcardsKeys.cards(deckId ?? 'none'),
    queryFn: () => flashcardsService.getDeckCards(deckId!, userId),
    enabled: enabled && Boolean(deckId),
  })
}

export function useCreateFlashcardDeck() {
  const { userId, contestId } = useFlashcardsScope()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: CreateFlashcardDeckInput) =>
      flashcardsService.createDeck({ ...input, userContestId: contestId }, userId),
    onSuccess: async (deck) => {
      if (!userId) return
      await invalidateAfterLearningUpdate(queryClient, {
        userId,
        contestId,
        extras: { flashcards: true, flashcardDeckId: deck.id },
      })
    },
  })
}

export function useUpdateFlashcardDeck() {
  const { userId, contestId } = useFlashcardsScope()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: UpdateFlashcardDeckInput) =>
      flashcardsService.updateDeck(input, userId),
    onSuccess: async (deck) => {
      if (!userId) return
      await invalidateAfterLearningUpdate(queryClient, {
        userId,
        contestId,
        extras: { flashcards: true, flashcardDeckId: deck.id },
      })
    },
  })
}

export function useDeleteFlashcardDeck() {
  const { userId, contestId } = useFlashcardsScope()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => flashcardsService.removeDeck(id, userId),
    onSuccess: async (_result, id) => {
      if (!userId) return
      await invalidateAfterLearningUpdate(queryClient, {
        userId,
        contestId,
        extras: { flashcards: true, flashcardDeckId: id },
      })
    },
  })
}

export function useReviewFlashcard() {
  const { userId, contestId } = useFlashcardsScope()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: ReviewFlashcardInput) =>
      learningEngineService.reviewFlashcard(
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
        extras: { flashcards: true },
      })
    },
  })
}
