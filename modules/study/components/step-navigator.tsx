'use client'

import { Check, ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

type Props = {
  canGoBack: boolean
  completeLabel?: string
  continueLabel?: string
  busy?: boolean
  hideComplete?: boolean
  onBack: () => void
  onContinue: () => void
  onComplete: () => void
}

export function StepNavigator({
  canGoBack,
  completeLabel = 'Marcar como concluído',
  continueLabel = 'Continuar',
  busy,
  hideComplete,
  onBack,
  onContinue,
  onComplete,
}: Props) {
  return (
    <div className="mt-auto flex flex-col gap-2 pt-4">
      {!hideComplete ? (
        <button
          type="button"
          disabled={busy}
          onClick={onComplete}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-3.5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:opacity-95 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Check className="size-4" />
          {completeLabel}
        </button>
      ) : null}

      <div className="flex gap-2">
        <button
          type="button"
          disabled={!canGoBack || busy}
          onClick={onBack}
          className={cn(
            'flex flex-1 items-center justify-center gap-1.5 rounded-2xl border border-border py-3 text-sm font-semibold text-foreground transition',
            'disabled:cursor-not-allowed disabled:opacity-40',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          )}
        >
          <ChevronLeft className="size-4" />
          Voltar
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={onContinue}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-muted py-3 text-sm font-semibold text-foreground transition hover:bg-muted/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
        >
          {continueLabel}
          <ChevronRight className="size-4" />
        </button>
      </div>
    </div>
  )
}
