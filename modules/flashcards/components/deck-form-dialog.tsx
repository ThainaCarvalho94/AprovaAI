'use client'

import { FormEvent, useEffect, useState } from 'react'
import { Layers, Plus, Star, Trash2 } from 'lucide-react'
import { Card, Field } from '@/components/shared'
import type { FlashcardCardDraft, FlashcardDeck } from '@/types'

type Mode = 'create' | 'edit'

type DraftCard = FlashcardCardDraft & { key: string }

function createEmptyCard(): DraftCard {
  return {
    key: crypto.randomUUID(),
    front: '',
    back: '',
    hint: null,
  }
}

function toDraftCards(
  cards: FlashcardCardDraft[] | undefined,
  fallbackEmpty: boolean,
): DraftCard[] {
  if (cards && cards.length > 0) {
    return cards.map((card) => ({
      key: card.id ?? crypto.randomUUID(),
      id: card.id,
      front: card.front,
      back: card.back,
      hint: card.hint ?? null,
    }))
  }
  return fallbackEmpty ? [createEmptyCard()] : [createEmptyCard()]
}

export function DeckFormDialog({
  open,
  mode,
  deck,
  initialCards,
  isLoadingCards,
  isSubmitting,
  error,
  onClose,
  onSubmit,
  onDelete,
  onToggleFavorite,
}: {
  open: boolean
  mode: Mode
  deck?: FlashcardDeck | null
  initialCards?: FlashcardCardDraft[]
  isLoadingCards?: boolean
  isSubmitting?: boolean
  error?: string | null
  onClose: () => void
  onSubmit: (input: {
    title: string
    description: string
    cards: FlashcardCardDraft[]
  }) => void | Promise<void>
  onDelete?: () => void | Promise<void>
  onToggleFavorite?: () => void | Promise<void>
}) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [cards, setCards] = useState<DraftCard[]>([createEmptyCard()])

  useEffect(() => {
    if (!open) return
    if (mode === 'create') {
      setTitle('')
      setDescription('')
      setCards([createEmptyCard()])
      return
    }
    setTitle(deck?.title ?? '')
    setDescription(deck?.description ?? '')
  }, [open, mode, deck?.id, deck?.title, deck?.description])

  useEffect(() => {
    if (!open || mode !== 'edit' || isLoadingCards) return
    setCards(toDraftCards(initialCards, true))
    // Sync once when cards finish loading for the selected deck.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, mode, deck?.id, isLoadingCards])

  if (!open) return null

  function updateCard(key: string, patch: Partial<FlashcardCardDraft>) {
    setCards((current) =>
      current.map((card) => (card.key === key ? { ...card, ...patch } : card)),
    )
  }

  function removeCard(key: string) {
    setCards((current) => {
      if (current.length <= 1) return current
      return current.filter((card) => card.key !== key)
    })
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    await onSubmit({
      title: title.trim(),
      description: description.trim(),
      cards: cards.map(({ id, front, back, hint }) => ({ id, front, back, hint })),
    })
  }

  const canSubmit =
    Boolean(title.trim()) &&
    cards.some((card) => card.front.trim() && card.back.trim()) &&
    !isLoadingCards

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/40 px-4 pb-6 pt-10 sm:items-center">
      <button
        type="button"
        aria-label="Fechar"
        className="absolute inset-0 cursor-default"
        onClick={onClose}
        disabled={isSubmitting}
      />
      <Card className="relative z-10 flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden shadow-lg">
        <div className="mb-4 flex shrink-0 items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-foreground">
              {mode === 'create' ? 'Novo baralho' : 'Editar baralho'}
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {mode === 'create'
                ? 'Defina o título e os cartões do baralho.'
                : 'Atualize cartões, favoritos ou exclua o baralho.'}
            </p>
          </div>
          {mode === 'edit' && onToggleFavorite ? (
            <button
              type="button"
              aria-label={deck?.isFavorite ? 'Remover dos favoritos' : 'Favoritar'}
              onClick={() => void onToggleFavorite()}
              disabled={isSubmitting}
              className="flex size-9 items-center justify-center rounded-full bg-muted text-foreground"
            >
              <Star
                className={`size-5 ${deck?.isFavorite ? 'fill-primary text-primary' : ''}`}
              />
            </button>
          ) : null}
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto"
        >
          <Field
            label="Título"
            name="deck-title"
            icon={Layers}
            placeholder="Ex.: Concordância verbal"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
            disabled={isSubmitting}
            autoFocus
          />

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-foreground">
              Descrição (opcional)
            </span>
            <textarea
              name="deck-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              disabled={isSubmitting}
              rows={2}
              placeholder="Breve resumo do baralho"
              className="w-full resize-none rounded-2xl border border-border bg-card px-3.5 py-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-ring/25 disabled:opacity-60"
            />
          </label>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-foreground">Cartões</p>
              <button
                type="button"
                onClick={() => setCards((current) => [...current, createEmptyCard()])}
                disabled={isSubmitting || isLoadingCards}
                className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs font-semibold text-foreground disabled:opacity-60"
              >
                <Plus className="size-3.5" />
                Adicionar
              </button>
            </div>

            {isLoadingCards ? (
              <div className="space-y-2">
                <div className="h-20 animate-pulse rounded-2xl bg-muted" />
                <div className="h-20 animate-pulse rounded-2xl bg-muted" />
              </div>
            ) : (
              cards.map((card, index) => (
                <div
                  key={card.key}
                  className="rounded-2xl border border-border bg-muted/40 p-3"
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-semibold text-muted-foreground">
                      Cartão {index + 1}
                    </span>
                    <button
                      type="button"
                      aria-label="Remover cartão"
                      onClick={() => removeCard(card.key)}
                      disabled={isSubmitting || cards.length <= 1}
                      className="rounded-full p-1 text-muted-foreground disabled:opacity-40"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                  <input
                    value={card.front}
                    onChange={(event) => updateCard(card.key, { front: event.target.value })}
                    disabled={isSubmitting}
                    placeholder="Frente"
                    className="mb-2 w-full rounded-xl border border-border bg-card px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus:border-primary"
                  />
                  <textarea
                    value={card.back}
                    onChange={(event) => updateCard(card.key, { back: event.target.value })}
                    disabled={isSubmitting}
                    placeholder="Verso"
                    rows={2}
                    className="w-full resize-none rounded-xl border border-border bg-card px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus:border-primary"
                  />
                </div>
              ))
            )}
          </div>

          {error ? (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          ) : null}

          <div className="flex shrink-0 flex-col gap-2 pt-1">
            <button
              type="submit"
              disabled={isSubmitting || !canSubmit}
              className="rounded-2xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-60"
            >
              {isSubmitting
                ? 'Salvando...'
                : mode === 'create'
                  ? 'Criar baralho'
                  : 'Salvar alterações'}
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-2xl bg-muted px-4 py-3 text-sm font-semibold text-foreground disabled:opacity-60"
            >
              Cancelar
            </button>
            {mode === 'edit' && onDelete ? (
              <button
                type="button"
                onClick={() => void onDelete()}
                disabled={isSubmitting}
                className="rounded-2xl px-4 py-3 text-sm font-semibold text-destructive disabled:opacity-60"
              >
                Excluir baralho
              </button>
            ) : null}
          </div>
        </form>
      </Card>
    </div>
  )
}
