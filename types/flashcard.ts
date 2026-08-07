export type FlashcardRating = 'again' | 'hard' | 'good' | 'easy'

export type FlashcardFilter = 'Todos' | 'Para revisar' | 'Favoritos'

export type FlashcardCard = {
  id: string
  deckId: string
  front: string
  back: string
  hint: string | null
  sortOrder: number
}

export type FlashcardDeck = {
  id: string
  title: string
  description: string | null
  isFavorite: boolean
  subjectId: string | null
  topicId: string | null
  cardCount: number
  dueCount: number
  createdAt: string
  updatedAt: string
}

export type FlashcardCardDraft = {
  id?: string
  front: string
  back: string
  hint?: string | null
}

export type CreateFlashcardDeckInput = {
  title: string
  description?: string | null
  subjectId?: string | null
  topicId?: string | null
  userContestId?: string | null
  cards?: FlashcardCardDraft[]
}

export type UpdateFlashcardDeckInput = {
  id: string
  title?: string
  description?: string | null
  isFavorite?: boolean
  subjectId?: string | null
  topicId?: string | null
  cards?: FlashcardCardDraft[]
}

export type ReviewFlashcard = {
  id: string
  deckId: string
  deckTitle: string
  front: string
  back: string
  hint: string | null
  dueAt: string
}

export type ReviewFlashcardInput = {
  flashcardId: string
  rating: FlashcardRating
  userContestId?: string | null
  contestTopicId?: string | null
  contestSubtopicId?: string | null
}

export type FlashcardProgress = {
  id: string
  flashcardId: string
  easeFactor: number
  intervalDays: number
  repetitions: number
  dueAt: string
  lastRating: FlashcardRating | null
}
