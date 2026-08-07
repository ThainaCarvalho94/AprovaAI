/**
 * LE-12 / PR-S2-06 — Port interno de Flashcards (Review Schedule / review).
 *
 * Único caminho do Learning Engine para flashcardsService.listDue / review.
 * CRUD de decks/cards permanece no módulo Flashcards.
 * Applications NÃO importam este módulo (ESLint LE-11: internal/).
 */
import { flashcardsService } from '@/services/flashcards.service'
import type {
  FlashcardProgress,
  ReviewFlashcard,
  ReviewFlashcardInput,
} from '@/types'

export const flashcardsPort = {
  listDue(
    userId?: string,
    options?: { deckId?: string; limit?: number; userContestId?: string | null },
  ): Promise<ReviewFlashcard[]> {
    return flashcardsService.listDue(userId, options)
  },

  review(
    input: ReviewFlashcardInput,
    userId?: string,
  ): Promise<FlashcardProgress> {
    return flashcardsService.review(input, userId)
  },
}
