'use client'

import { useState } from 'react'
import { Check, Minus, RotateCw, ThumbsUp, X } from 'lucide-react'
import { ScreenHeader } from '@/components/layout'
import { ProgressBar } from '@/components/shared'
import type { FlashcardRating, ReviewFlashcard } from '@/types'

const RATINGS: {
  rating: FlashcardRating
  label: string
  icon: typeof X
  className: string
}[] = [
  {
    rating: 'again',
    label: 'Errei',
    icon: X,
    className: 'border-destructive/30 bg-destructive/10 text-destructive',
  },
  {
    rating: 'hard',
    label: 'Difícil',
    icon: Minus,
    className: 'border-chart-4/30 bg-chart-4/10 text-chart-4',
  },
  {
    rating: 'good',
    label: 'Bom',
    icon: ThumbsUp,
    className: 'border-primary/30 bg-primary/10 text-primary',
  },
  {
    rating: 'easy',
    label: 'Fácil',
    icon: Check,
    className: 'border-chart-5/30 bg-chart-5/10 text-chart-5',
  },
]

export function FlashcardReviewSession({
  cards,
  deckTitle,
  isSubmitting,
  error,
  onBack,
  onRate,
}: {
  cards: ReviewFlashcard[]
  deckTitle?: string | null
  isSubmitting?: boolean
  error?: string | null
  onBack: () => void
  onRate: (flashcardId: string, rating: FlashcardRating) => void | Promise<void>
}) {
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [done, setDone] = useState(false)

  const total = cards.length
  const current = cards[index]
  const remaining = Math.max(total - index - (done ? 0 : 1), 0)
  const progress = total === 0 ? 0 : Math.round(((done ? total : index) / total) * 100)

  async function handleRate(rating: FlashcardRating) {
    if (!current || isSubmitting || done) return
    try {
      await onRate(current.id, rating)
    } catch {
      return
    }
    setFlipped(false)
    if (index >= total - 1) {
      setDone(true)
      return
    }
    setIndex((value) => value + 1)
  }

  if (total === 0 || done) {
    return (
      <div className="flex flex-1 flex-col overflow-hidden pt-1">
        <ScreenHeader
          title="Revisão"
          subtitle={deckTitle ?? 'Flashcards'}
          onBack={onBack}
        />
        <div className="flex flex-1 flex-col items-center justify-center px-5 pb-8 text-center">
          <div className="flex size-16 items-center justify-center rounded-3xl bg-primary/10 text-primary">
            <Check className="size-8" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-foreground">
            {total === 0 ? 'Nada para revisar agora' : 'Revisão concluída'}
          </h2>
          <p className="mt-2 max-w-xs text-sm text-muted-foreground">
            {total === 0
              ? 'Todos os cartões deste baralho estão agendados para mais tarde.'
              : `Você revisou ${total} cartão${total === 1 ? '' : 's'} com repetição espaçada.`}
          </p>
          <button
            type="button"
            onClick={onBack}
            className="mt-6 rounded-2xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground"
          >
            Voltar aos baralhos
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden pt-1">
      <ScreenHeader
        title="Revisão"
        subtitle={current.deckTitle}
        onBack={onBack}
      />

      <div className="px-5 pb-4">
        <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-muted-foreground">
          <span>
            Cartão {index + 1} de {total}
          </span>
          <span>{remaining} restantes</span>
        </div>
        <ProgressBar value={progress} />
      </div>

      <div className="flex flex-1 flex-col justify-center px-5">
        <button
          type="button"
          onClick={() => setFlipped((value) => !value)}
          className="relative w-full appearance-none border-0 bg-transparent p-0 text-left"
        >
          <div className="absolute inset-x-4 -top-3 h-full rounded-3xl border border-border bg-card/60" />
          <div className="absolute inset-x-2 -top-1.5 h-full rounded-3xl border border-border bg-card/80" />
          <div className="relative flex min-h-[320px] flex-col items-center justify-center rounded-3xl border border-border bg-card p-6 text-center shadow-sm">
            <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-primary">
              {flipped ? 'Verso' : 'Frente'}
            </span>
            <p className="mt-6 text-xl font-semibold leading-relaxed text-foreground">
              {flipped ? current.back : current.front}
            </p>
            {flipped && current.hint ? (
              <p className="mt-4 text-sm text-muted-foreground">Dica: {current.hint}</p>
            ) : null}
            <span className="mt-8 inline-flex items-center gap-2 rounded-full bg-muted px-4 py-2 text-sm font-medium text-foreground">
              <RotateCw className="size-4" />
              {flipped ? 'Toque para ver a frente' : 'Toque para ver a resposta'}
            </span>
          </div>
        </button>
      </div>

      <div className="px-5 pb-8 pt-6">
        <p className="mb-3 text-center text-sm text-muted-foreground">
          Como foi seu desempenho?
        </p>
        {error ? (
          <p className="mb-3 text-center text-sm text-destructive" role="alert">
            {error}
          </p>
        ) : null}
        <div className="grid grid-cols-4 gap-2">
          {RATINGS.map(({ rating, label, icon: Icon, className }) => (
            <button
              key={rating}
              type="button"
              disabled={!flipped || isSubmitting}
              onClick={() => void handleRate(rating)}
              className={`flex flex-col items-center gap-1.5 rounded-2xl border py-3 text-xs font-semibold disabled:opacity-50 ${className}`}
            >
              <Icon className="size-5" />
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
