'use client'

import { useEffect, useMemo, useState } from 'react'
import { Layers, Pencil, Play, Plus, Search, Star } from 'lucide-react'
import { FLASHCARD_FILTERS } from '@/constants'
import { ScreenHeader, HeaderIconButton } from '@/components/layout'
import { Card, Pill } from '@/components/shared'
import { EmptyState } from '@/modules/dashboard/components/empty-state'
import { DeckFormDialog } from '@/modules/flashcards/components/deck-form-dialog'
import { FlashcardReviewSession } from '@/modules/flashcards/components/flashcard-review-session'
import {
  FlashcardsEmpty,
  FlashcardsSkeleton,
} from '@/modules/flashcards/components/flashcards-states'
import { useDueFlashcards } from '@/learning_engine'
import {
  useCreateFlashcardDeck,
  useDeleteFlashcardDeck,
  useFlashcardCards,
  useFlashcardDecks,
  useReviewFlashcard,
  useUpdateFlashcardDeck,
} from '@/modules/flashcards/hooks'
import type {
  FlashcardCardDraft,
  FlashcardDeck,
  FlashcardFilter,
  FlashcardRating,
  ReviewFlashcard,
} from '@/types'

const EMPTY_CARDS: ReviewFlashcard[] = []

function getErrorMessage(error: unknown, fallback: string) {
  if (error instanceof Error && error.message) return error.message
  if (error && typeof error === 'object' && 'message' in error) {
    const message = (error as { message?: unknown }).message
    if (typeof message === 'string' && message.trim()) return message
  }
  return fallback
}

function matchesFilter(deck: FlashcardDeck, filter: FlashcardFilter) {
  switch (filter) {
    case 'Para revisar':
      return deck.dueCount > 0
    case 'Favoritos':
      return deck.isFavorite
    case 'Todos':
    default:
      return true
  }
}

export function FlashcardsScreen({ onBack }: { onBack: () => void }) {
  const { data: decks = [], isLoading, isError } = useFlashcardDecks()
  const createDeck = useCreateFlashcardDeck()
  const updateDeck = useUpdateFlashcardDeck()
  const deleteDeck = useDeleteFlashcardDeck()
  const reviewFlashcard = useReviewFlashcard()

  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<FlashcardFilter>('Todos')
  const [dialogMode, setDialogMode] = useState<'create' | 'edit' | null>(null)
  const [selected, setSelected] = useState<FlashcardDeck | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [reviewDeckId, setReviewDeckId] = useState<string | null>(null)
  const [reviewError, setReviewError] = useState<string | null>(null)
  const [isReviewingAll, setIsReviewingAll] = useState(false)
  const [sessionCards, setSessionCards] = useState<ReviewFlashcard[]>([])
  const [sessionReady, setSessionReady] = useState(false)

  const editingDeckId = dialogMode === 'edit' ? selected?.id ?? null : null
  const { data: editCardsData, isLoading: isLoadingCards } = useFlashcardCards(editingDeckId)

  const activeReviewDeckId = isReviewingAll ? null : reviewDeckId
  const isInReview = reviewDeckId !== null || isReviewingAll
  const { data: dueCardsData, isLoading: isLoadingDue, isError: isDueError } = useDueFlashcards(
    activeReviewDeckId,
    { enabled: isInReview },
  )
  const dueCards = dueCardsData ?? EMPTY_CARDS

  useEffect(() => {
    if (!isInReview || isLoadingDue || sessionReady) return
    setSessionCards(dueCards)
    setSessionReady(true)
  }, [isInReview, isLoadingDue, dueCards, sessionReady])

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return decks.filter((deck) => {
      if (!matchesFilter(deck, filter)) return false
      if (!normalized) return true
      return (
        deck.title.toLowerCase().includes(normalized) ||
        (deck.description?.toLowerCase().includes(normalized) ?? false)
      )
    })
  }, [decks, filter, query])

  const totalDue = useMemo(
    () => decks.reduce((sum, deck) => sum + deck.dueCount, 0),
    [decks],
  )

  const isMutating =
    createDeck.isPending || updateDeck.isPending || deleteDeck.isPending

  const draftCards: FlashcardCardDraft[] = useMemo(
    () =>
      (editCardsData ?? []).map((card) => ({
        id: card.id,
        front: card.front,
        back: card.back,
        hint: card.hint,
      })),
    [editCardsData],
  )

  function openCreate() {
    setSelected(null)
    setFormError(null)
    setDialogMode('create')
  }

  function openEdit(deck: FlashcardDeck) {
    setSelected(deck)
    setFormError(null)
    setDialogMode('edit')
  }

  function closeDialog() {
    if (isMutating) return
    setDialogMode(null)
    setSelected(null)
    setFormError(null)
  }

  function startReview(deckId: string) {
    setReviewError(null)
    setIsReviewingAll(false)
    setSessionReady(false)
    setSessionCards([])
    setReviewDeckId(deckId)
  }

  function startReviewAll() {
    setReviewError(null)
    setReviewDeckId(null)
    setSessionReady(false)
    setSessionCards([])
    setIsReviewingAll(true)
  }

  function exitReview() {
    setReviewDeckId(null)
    setIsReviewingAll(false)
    setReviewError(null)
    setSessionCards([])
    setSessionReady(false)
  }

  async function handleSubmit(input: {
    title: string
    description: string
    cards: FlashcardCardDraft[]
  }) {
    setFormError(null)
    try {
      if (dialogMode === 'create') {
        await createDeck.mutateAsync({
          title: input.title,
          description: input.description,
          cards: input.cards,
        })
      } else if (dialogMode === 'edit' && selected) {
        const updated = await updateDeck.mutateAsync({
          id: selected.id,
          title: input.title,
          description: input.description,
          cards: input.cards,
        })
        setSelected(updated)
      }
      setDialogMode(null)
      setSelected(null)
    } catch (error) {
      setFormError(getErrorMessage(error, 'Não foi possível salvar o baralho.'))
    }
  }

  async function handleDelete() {
    if (!selected) return
    setFormError(null)
    try {
      await deleteDeck.mutateAsync(selected.id)
      setDialogMode(null)
      setSelected(null)
    } catch (error) {
      setFormError(getErrorMessage(error, 'Não foi possível excluir o baralho.'))
    }
  }

  async function handleToggleFavorite() {
    if (!selected) return
    setFormError(null)
    try {
      const updated = await updateDeck.mutateAsync({
        id: selected.id,
        isFavorite: !selected.isFavorite,
      })
      setSelected(updated)
    } catch (error) {
      setFormError(getErrorMessage(error, 'Não foi possível atualizar favorito.'))
    }
  }

  async function handleToggleFavoriteFromList(deck: FlashcardDeck) {
    try {
      await updateDeck.mutateAsync({
        id: deck.id,
        isFavorite: !deck.isFavorite,
      })
    } catch {
      // list row toggle; silent — user can open edit to see errors
    }
  }

  async function handleRate(flashcardId: string, rating: FlashcardRating) {
    setReviewError(null)
    try {
      await reviewFlashcard.mutateAsync({ flashcardId, rating })
    } catch (error) {
      setReviewError(getErrorMessage(error, 'Não foi possível registrar a revisão.'))
      throw error
    }
  }

  if (isInReview) {
    if (isLoadingDue || !sessionReady) {
      return (
        <div className="flex flex-1 flex-col overflow-hidden pt-1">
          <ScreenHeader title="Revisão" subtitle="Carregando cartões..." onBack={exitReview} />
          <FlashcardsSkeleton />
        </div>
      )
    }

    if (isDueError) {
      return (
        <div className="flex flex-1 flex-col overflow-hidden pt-1">
          <ScreenHeader title="Revisão" onBack={exitReview} />
          <div className="px-5 pb-6">
            <Card>
              <EmptyState
                icon={Layers}
                title="Não foi possível carregar a revisão"
                description="Verifique sua conexão e tente novamente."
              />
            </Card>
          </div>
        </div>
      )
    }

    const reviewTitle =
      decks.find((deck) => deck.id === reviewDeckId)?.title ?? 'Todos os baralhos'

    return (
      <FlashcardReviewSession
        cards={sessionCards}
        deckTitle={reviewTitle}
        isSubmitting={reviewFlashcard.isPending}
        error={reviewError}
        onBack={exitReview}
        onRate={handleRate}
      />
    )
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden pt-1">
      <ScreenHeader
        title="Flashcards"
        subtitle={
          totalDue > 0
            ? `${totalDue} para revisar hoje`
            : `${decks.length} baralho${decks.length === 1 ? '' : 's'}`
        }
        onBack={onBack}
        action={
          <HeaderIconButton
            icon={Plus}
            label="Novo baralho"
            onClick={openCreate}
          />
        }
      />

      {totalDue > 0 ? (
        <div className="px-5 pb-3">
          <button
            type="button"
            onClick={startReviewAll}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground"
          >
            <Play className="size-4" />
            Revisar {totalDue} cartão{totalDue === 1 ? '' : 's'}
          </button>
        </div>
      ) : null}

      <div className="px-5 pb-3">
        <div className="flex items-center gap-2.5 rounded-2xl border border-border bg-card px-3.5 py-3">
          <Search className="size-5 text-muted-foreground" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar baralho"
            className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto px-5 pb-3">
        {FLASHCARD_FILTERS.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setFilter(item)}
            className="appearance-none border-0 bg-transparent p-0"
          >
            <Pill active={filter === item}>{item}</Pill>
          </button>
        ))}
      </div>

      {isLoading ? (
        <FlashcardsSkeleton />
      ) : isError ? (
        <div className="px-5 pb-6">
          <Card>
            <EmptyState
              icon={Layers}
              title="Não foi possível carregar os flashcards"
              description="Verifique sua conexão e tente novamente em instantes."
            />
          </Card>
        </div>
      ) : decks.length === 0 ? (
        <div className="px-5 pb-6">
          <FlashcardsEmpty onAdd={openCreate} />
        </div>
      ) : (
        <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-5 pb-6">
          {filtered.length === 0 ? (
            <Card>
              <EmptyState
                icon={Search}
                title="Nenhum baralho encontrado"
                description="Ajuste a busca ou o filtro para ver seus baralhos."
              />
            </Card>
          ) : (
            filtered.map((deck) => (
              <Card key={deck.id}>
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => openEdit(deck)}
                    className="min-w-0 flex-1 appearance-none border-0 bg-transparent p-0 text-left"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                        <Layers className="size-5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {deck.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {deck.cardCount} cartão{deck.cardCount === 1 ? '' : 's'}
                          {deck.dueCount > 0
                            ? ` · ${deck.dueCount} para revisar`
                            : ' · em dia'}
                        </p>
                      </div>
                    </div>
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label={deck.isFavorite ? 'Remover dos favoritos' : 'Favoritar'}
                      onClick={() => void handleToggleFavoriteFromList(deck)}
                      className="flex size-9 items-center justify-center rounded-full bg-muted text-foreground"
                    >
                      <Star
                        className={`size-4 ${deck.isFavorite ? 'fill-primary text-primary' : ''}`}
                      />
                    </button>
                    <button
                      type="button"
                      aria-label="Editar baralho"
                      onClick={() => openEdit(deck)}
                      className="flex size-9 items-center justify-center rounded-full bg-muted text-foreground"
                    >
                      <Pencil className="size-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Revisar baralho"
                      onClick={() => startReview(deck.id)}
                      disabled={deck.dueCount === 0}
                      className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground disabled:opacity-40"
                    >
                      <Play className="size-4" />
                    </button>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      )}

      <DeckFormDialog
        open={dialogMode !== null}
        mode={dialogMode === 'edit' ? 'edit' : 'create'}
        deck={selected}
        initialCards={dialogMode === 'edit' ? draftCards : undefined}
        isLoadingCards={dialogMode === 'edit' && isLoadingCards}
        isSubmitting={isMutating}
        error={formError}
        onClose={closeDialog}
        onSubmit={handleSubmit}
        onDelete={dialogMode === 'edit' ? handleDelete : undefined}
        onToggleFavorite={dialogMode === 'edit' ? handleToggleFavorite : undefined}
      />
    </div>
  )
}
