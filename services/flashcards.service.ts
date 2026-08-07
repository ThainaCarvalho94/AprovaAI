/**
 * Flashcards — CRUD de decks/cards + adapter de persistência SRS.
 *
 * LE-12 / PR-S2-04 — Descoberta da fila due (listDue) é API pública do Learning Engine.
 * Applications devem usar `learningEngineService.listDueFlashcards` /
 * `useDueFlashcards` (não chamar listDue diretamente).
 */
import { createClient } from '@/lib/supabase/client'
import type {
  CreateFlashcardDeckInput,
  FlashcardCard,
  FlashcardCardDraft,
  FlashcardDeck,
  FlashcardProgress,
  ReviewFlashcard,
  ReviewFlashcardInput,
  UpdateFlashcardDeckInput,
} from '@/types'

type SubjectJoin = { name: string } | { name: string }[] | null

type DeckRow = {
  id: string
  title: string
  description: string | null
  is_favorite: boolean
  subject_id: string | null
  topic_id: string | null
  created_at: string
  updated_at: string
  subjects: SubjectJoin
  flashcards: { count: number }[] | null
}

type CardRow = {
  id: string
  deck_id: string
  front: string
  back: string
  hint: string | null
  sort_order: number
}

type ProgressRow = {
  id: string
  flashcard_id: string
  ease_factor: number | string
  interval_days: number
  repetitions: number
  due_at: string
  last_rating: FlashcardProgress['lastRating']
}

type DueCardRow = {
  id: string
  due_at: string
  flashcards:
    | {
        id: string
        deck_id: string
        front: string
        back: string
        hint: string | null
        flashcard_decks:
          | { title: string }
          | { title: string }[]
          | null
      }
    | {
        id: string
        deck_id: string
        front: string
        back: string
        hint: string | null
        flashcard_decks:
          | { title: string }
          | { title: string }[]
          | null
      }[]
    | null
}

function unwrapOne<T>(value: T | T[] | null | undefined): T | null {
  if (!value) return null
  return Array.isArray(value) ? (value[0] ?? null) : value
}

function cardsCount(row: DeckRow): number {
  const agg = row.flashcards
  if (!agg || agg.length === 0) return 0
  return Number(agg[0]?.count ?? 0)
}

function mapDeck(row: DeckRow, dueCount = 0): FlashcardDeck {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    isFavorite: Boolean(row.is_favorite),
    subjectId: row.subject_id,
    topicId: row.topic_id,
    cardCount: cardsCount(row),
    dueCount,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

function mapCard(row: CardRow): FlashcardCard {
  return {
    id: row.id,
    deckId: row.deck_id,
    front: row.front,
    back: row.back,
    hint: row.hint,
    sortOrder: row.sort_order,
  }
}

function mapProgress(row: ProgressRow): FlashcardProgress {
  return {
    id: row.id,
    flashcardId: row.flashcard_id,
    easeFactor: Number(row.ease_factor),
    intervalDays: Number(row.interval_days),
    repetitions: Number(row.repetitions),
    dueAt: row.due_at,
    lastRating: row.last_rating,
  }
}

function normalizeDrafts(cards?: FlashcardCardDraft[]): FlashcardCardDraft[] {
  if (!cards) return []
  return cards
    .map((card) => ({
      id: card.id,
      front: card.front.trim(),
      back: card.back.trim(),
      hint: card.hint?.trim() || null,
    }))
    .filter((card) => card.front && card.back)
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

async function getDueCountsByDeck(
  uid: string,
  userContestId?: string | null,
): Promise<Map<string, number>> {
  const counts = new Map<string, number>()
  const supabase = createClient()
  const nowIso = new Date().toISOString()

  let query = supabase
    .from('flashcard_progress')
    .select(
      `
      flashcards!inner (
        deck_id,
        flashcard_decks!inner ( user_id, user_contest_id )
      )
    `,
    )
    .eq('user_id', uid)
    .eq('flashcards.flashcard_decks.user_id', uid)
    .lte('due_at', nowIso)

  if (userContestId) {
    query = query.eq('flashcards.flashcard_decks.user_contest_id', userContestId)
  }

  const { data, error } = await query

  if (error) throw error

  for (const row of data ?? []) {
    const flashcard = unwrapOne(
      row.flashcards as { deck_id: string } | { deck_id: string }[] | null,
    )
    const deckId = flashcard?.deck_id
    if (!deckId) continue
    counts.set(deckId, (counts.get(deckId) ?? 0) + 1)
  }

  return counts
}

async function replaceDeckCards(
  deckId: string,
  uid: string,
  cards: FlashcardCardDraft[],
): Promise<void> {
  const supabase = createClient()
  const drafts = normalizeDrafts(cards)

  const { data: existing, error: existingError } = await supabase
    .from('flashcards')
    .select('id')
    .eq('deck_id', deckId)

  if (existingError) throw existingError

  const existingIds = new Set((existing ?? []).map((row) => row.id as string))
  const keepIds = new Set(drafts.map((card) => card.id).filter(Boolean) as string[])

  const toDelete = [...existingIds].filter((id) => !keepIds.has(id))
  if (toDelete.length > 0) {
    const { error: deleteError } = await supabase.from('flashcards').delete().in('id', toDelete)
    if (deleteError) throw deleteError
  }

  const toInsert: {
    deck_id: string
    front: string
    back: string
    hint: string | null
    sort_order: number
  }[] = []

  for (let index = 0; index < drafts.length; index += 1) {
    const draft = drafts[index]
    if (draft.id && existingIds.has(draft.id)) {
      const { error: updateError } = await supabase
        .from('flashcards')
        .update({
          front: draft.front,
          back: draft.back,
          hint: draft.hint,
          sort_order: index,
        })
        .eq('id', draft.id)
        .eq('deck_id', deckId)

      if (updateError) throw updateError
    } else {
      toInsert.push({
        deck_id: deckId,
        front: draft.front,
        back: draft.back,
        hint: draft.hint ?? null,
        sort_order: index,
      })
    }
  }

  if (toInsert.length > 0) {
    const { data: inserted, error: insertError } = await supabase
      .from('flashcards')
      .insert(toInsert)
      .select('id')

    if (insertError) throw insertError

    const progressRows = (inserted ?? []).map((row) => ({
      user_id: uid,
      flashcard_id: row.id as string,
      due_at: new Date().toISOString(),
    }))

    if (progressRows.length > 0) {
      const { error: progressError } = await supabase
        .from('flashcard_progress')
        .upsert(progressRows, { onConflict: 'user_id,flashcard_id' })
      if (progressError) throw progressError
    }
  }

  const { error: ensureError } = await supabase.rpc('ensure_flashcard_progress', {
    p_deck_id: deckId,
  })
  if (ensureError) throw ensureError
}

export const flashcardsService = {
  async listDecks(
    userId?: string,
    userContestId?: string | null,
  ): Promise<FlashcardDeck[]> {
    const uid = await requireUserId(userId)
    const supabase = createClient()

    const { error: ensureError } = await supabase.rpc('ensure_user_flashcard_progress')
    if (ensureError) throw ensureError

    let query = supabase
      .from('flashcard_decks')
      .select(
        `
        id,
        title,
        description,
        is_favorite,
        subject_id,
        topic_id,
        created_at,
        updated_at,
        subjects ( name ),
        flashcards ( count )
      `,
      )
      .eq('user_id', uid)
      .order('is_favorite', { ascending: false })
      .order('updated_at', { ascending: false })

    if (userContestId) {
      query = query.eq('user_contest_id', userContestId)
    }

    const { data, error } = await query
    if (error) throw error

    const rows = (data as DeckRow[] | null) ?? []
    const dueCounts = await getDueCountsByDeck(uid, userContestId)

    return rows.map((row) => mapDeck(row, dueCounts.get(row.id) ?? 0))
  },

  async getDeckCards(deckId: string, userId?: string): Promise<FlashcardCard[]> {
    await requireUserId(userId)
    const supabase = createClient()

    const { data, error } = await supabase
      .from('flashcards')
      .select('id, deck_id, front, back, hint, sort_order')
      .eq('deck_id', deckId)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true })

    if (error) throw error
    return ((data as CardRow[] | null) ?? []).map(mapCard)
  },

  async createDeck(input: CreateFlashcardDeckInput, userId?: string): Promise<FlashcardDeck> {
    const uid = await requireUserId(userId)
    const supabase = createClient()
    const title = input.title.trim()
    if (!title) throw new Error('Informe o título do baralho.')

    const drafts = normalizeDrafts(input.cards)
    if (drafts.length === 0) {
      throw new Error('Adicione ao menos um cartão com frente e verso.')
    }

    const { data: deck, error } = await supabase
      .from('flashcard_decks')
      .insert({
        user_id: uid,
        title,
        description: input.description?.trim() || null,
        subject_id: input.subjectId ?? null,
        topic_id: input.topicId ?? null,
        user_contest_id: input.userContestId ?? null,
        is_favorite: false,
      })
      .select(
        `
        id,
        title,
        description,
        is_favorite,
        subject_id,
        topic_id,
        created_at,
        updated_at,
        subjects ( name ),
        flashcards ( count )
      `,
      )
      .single()

    if (error) throw error

    await replaceDeckCards(deck.id, uid, drafts)

    const decks = await this.listDecks(uid, input.userContestId)
    const created = decks.find((item) => item.id === deck.id)
    if (!created) throw new Error('Baralho criado, mas não foi possível carregar o resultado.')
    return created
  },

  async updateDeck(input: UpdateFlashcardDeckInput, userId?: string): Promise<FlashcardDeck> {
    const uid = await requireUserId(userId)
    const supabase = createClient()

    const patch: Record<string, unknown> = {}
    if (input.title !== undefined) {
      const title = input.title.trim()
      if (!title) throw new Error('Informe o título do baralho.')
      patch.title = title
    }
    if (input.description !== undefined) {
      patch.description = input.description?.trim() || null
    }
    if (input.isFavorite !== undefined) {
      patch.is_favorite = input.isFavorite
    }
    if (input.subjectId !== undefined) {
      patch.subject_id = input.subjectId
    }
    if (input.topicId !== undefined) {
      patch.topic_id = input.topicId
    }

    if (Object.keys(patch).length > 0) {
      const { error } = await supabase
        .from('flashcard_decks')
        .update(patch)
        .eq('id', input.id)
        .eq('user_id', uid)

      if (error) throw error
    }

    if (input.cards) {
      const drafts = normalizeDrafts(input.cards)
      if (drafts.length === 0) {
        throw new Error('O baralho precisa ter ao menos um cartão.')
      }
      await replaceDeckCards(input.id, uid, drafts)
    }

    const decks = await this.listDecks(uid)
    const updated = decks.find((item) => item.id === input.id)
    if (!updated) throw new Error('Não foi possível atualizar o baralho.')
    return updated
  },

  async removeDeck(id: string, userId?: string): Promise<void> {
    const uid = await requireUserId(userId)
    const supabase = createClient()

    const { error } = await supabase
      .from('flashcard_decks')
      .delete()
      .eq('id', id)
      .eq('user_id', uid)

    if (error) throw error
  },

  /** @internal Prefer `learningEngineService.listDueFlashcards` / `useDueFlashcards`. */
  async listDue(
    userId?: string,
    options?: { deckId?: string; limit?: number; userContestId?: string | null },
  ): Promise<ReviewFlashcard[]> {
    const uid = await requireUserId(userId)
    const supabase = createClient()
    const limit = options?.limit ?? 40

    if (options?.deckId) {
      const { error: ensureError } = await supabase.rpc('ensure_flashcard_progress', {
        p_deck_id: options.deckId,
      })
      if (ensureError) throw ensureError
    }

    let query = supabase
      .from('flashcard_progress')
      .select(
        `
        id,
        due_at,
        flashcards!inner (
          id,
          deck_id,
          front,
          back,
          hint,
          flashcard_decks!inner ( title, user_contest_id )
        )
      `,
      )
      .eq('user_id', uid)
      .lte('due_at', new Date().toISOString())
      .order('due_at', { ascending: true })
      .limit(limit)

    if (options?.deckId) {
      query = query.eq('flashcards.deck_id', options.deckId)
    }

    if (options?.userContestId) {
      query = query.eq('flashcards.flashcard_decks.user_contest_id', options.userContestId)
    }

    const { data, error } = await query
    if (error) throw error

    return ((data as DueCardRow[] | null) ?? [])
      .map((row) => {
        const flashcard = unwrapOne(row.flashcards)
        if (!flashcard) return null
        const deck = unwrapOne(flashcard.flashcard_decks)
        return {
          id: flashcard.id,
          deckId: flashcard.deck_id,
          deckTitle: deck?.title ?? 'Flashcards',
          front: flashcard.front,
          back: flashcard.back,
          hint: flashcard.hint,
          dueAt: row.due_at,
        } satisfies ReviewFlashcard
      })
      .filter((item): item is ReviewFlashcard => item !== null)
  },

  async review(input: ReviewFlashcardInput, userId?: string): Promise<FlashcardProgress> {
    await requireUserId(userId)
    const supabase = createClient()

    const { data, error } = await supabase.rpc('review_flashcard', {
      p_flashcard_id: input.flashcardId,
      p_rating: input.rating,
      p_user_contest_id: input.userContestId ?? null,
      p_contest_topic_id: input.contestTopicId ?? null,
      p_contest_subtopic_id: input.contestSubtopicId ?? null,
    })

    if (error) throw error
    if (!data) throw new Error('Não foi possível registrar a revisão.')
    return mapProgress(data as ProgressRow)
  },
}
