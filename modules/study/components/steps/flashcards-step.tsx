'use client'

import { useEffect, useRef, useState } from 'react'
import { Check, Minus, ThumbsUp, X } from 'lucide-react'
import { Card, ProgressBar } from '@/components/shared'
import { useDueFlashcards } from '@/learning_engine'
import { useReviewFlashcard } from '@/modules/flashcards/hooks'
import type { FlashcardRating } from '@/types'
import { EmptyStepHint, StepShell } from './step-shell'
import { cn } from '@/lib/utils'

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

type Props = {
  userContestId?: string | null
  contestTopicId?: string | null
  contestSubtopicId?: string | null
  onReviewed: (count: number) => void
  onFinished: () => void
}

export function FlashcardsStep({
  userContestId,
  contestTopicId,
  contestSubtopicId,
  onReviewed,
  onFinished,
}: Props) {
  const dueQuery = useDueFlashcards(null, { enabled: true })
  const review = useReviewFlashcard()
  const cards = (dueQuery.data ?? []).slice(0, 12)

  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [done, setDone] = useState(false)
  const [reviewed, setReviewed] = useState(0)
  const skippedEmptyRef = useRef(false)
  const onFinishedRef = useRef(onFinished)
  onFinishedRef.current = onFinished

  const total = cards.length
  const current = cards[index]
  const progress = total === 0 ? 0 : Math.round(((done ? total : index) / total) * 100)

  useEffect(() => {
    if (dueQuery.isLoading || total > 0 || skippedEmptyRef.current) return
    skippedEmptyRef.current = true
    setDone(true)
    onFinishedRef.current()
  }, [dueQuery.isLoading, total])

  async function handleRate(rating: FlashcardRating) {
    if (!current || review.isPending || done) return
    try {
      await review.mutateAsync({
        flashcardId: current.id,
        rating,
        userContestId: userContestId ?? null,
        contestTopicId: contestTopicId ?? null,
        contestSubtopicId: contestSubtopicId ?? null,
      })
    } catch {
      return
    }
    const nextCount = reviewed + 1
    setReviewed(nextCount)
    onReviewed(nextCount)
    setFlipped(false)
    if (index >= total - 1) {
      setDone(true)
      onFinished()
      return
    }
    setIndex((v) => v + 1)
  }

  if (dueQuery.isLoading) {
    return (
      <StepShell title="Flashcards">
        <Card className="flex min-h-[200px] items-center justify-center">
          <p className="text-sm text-muted-foreground">Carregando cartões...</p>
        </Card>
      </StepShell>
    )
  }

  if (total === 0) {
    return (
      <StepShell title="Flashcards">
        <Card className="flex min-h-[120px] items-center justify-center">
          <p className="text-sm text-muted-foreground">Sem flashcards devidos — avançando...</p>
        </Card>
      </StepShell>
    )
  }

  if (done) {
    return (
      <StepShell title="Flashcards" subtitle="Repetição espaçada">
        <EmptyStepHint
          message={`Você revisou ${reviewed} cartão${reviewed === 1 ? '' : 's'}.`}
        />
      </StepShell>
    )
  }

  return (
    <StepShell title="Flashcards" subtitle={`${index + 1} de ${total} · repetição espaçada`}>
      <div className="mb-3">
        <ProgressBar value={progress} />
      </div>
      <button
        type="button"
        onClick={() => setFlipped((v) => !v)}
        className="flex min-h-[220px] w-full flex-1 flex-col items-center justify-center rounded-3xl border border-border bg-card px-5 py-8 text-center shadow-sm transition hover:border-primary/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label={flipped ? 'Mostrar frente' : 'Mostrar verso'}
      >
        <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
          {flipped ? 'Resposta' : 'Pergunta'}
        </p>
        <p className="mt-3 text-base font-medium leading-relaxed text-foreground">
          {flipped ? current.back : current.front}
        </p>
        <p className="mt-4 text-xs text-muted-foreground">Toque para virar</p>
      </button>

      {flipped ? (
        <div className="mt-3 grid grid-cols-2 gap-2">
          {RATINGS.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.rating}
                type="button"
                disabled={review.isPending}
                onClick={() => void handleRate(item.rating)}
                className={cn(
                  'flex items-center justify-center gap-1.5 rounded-2xl border py-3 text-xs font-semibold',
                  item.className,
                )}
              >
                <Icon className="size-3.5" />
                {item.label}
              </button>
            )
          })}
        </div>
      ) : null}
    </StepShell>
  )
}
