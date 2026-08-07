'use client'

import { Check, Circle, Lock } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { GuidedStepRuntime, GuidedStudyStepId } from '@/types'

type Props = {
  steps: GuidedStepRuntime[]
  onSelect?: (id: GuidedStudyStepId) => void
}

export function GuidedStepRail({ steps, onSelect }: Props) {
  const visible = steps.filter((s) => s.id !== 'coach')

  return (
    <nav aria-label="Progresso da aula" className="overflow-x-auto pb-1">
      <ol className="flex min-w-max gap-1.5">
        {visible.map((step) => {
          const clickable =
            step.status === 'done' || step.status === 'current'
          return (
            <li key={step.id}>
              <button
                type="button"
                disabled={!clickable}
                onClick={() => onSelect?.(step.id)}
                className={cn(
                  'flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium transition',
                  step.status === 'current' &&
                    'bg-primary text-primary-foreground shadow-sm',
                  step.status === 'done' &&
                    'bg-chart-5/15 text-chart-5 hover:bg-chart-5/25',
                  step.status === 'locked' &&
                    'cursor-not-allowed bg-muted/70 text-muted-foreground/70',
                )}
                aria-current={step.status === 'current' ? 'step' : undefined}
              >
                {step.status === 'done' ? (
                  <Check className="size-3" aria-hidden />
                ) : step.status === 'current' ? (
                  <Circle className="size-3 fill-current" aria-hidden />
                ) : (
                  <Lock className="size-3" aria-hidden />
                )}
                {step.shortLabel}
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
