'use client'

import { Check } from 'lucide-react'
import { Card } from '@/components/shared'
import { GUIDED_CHECKLIST_ITEMS } from '@/constants/study-steps'
import { StepShell } from './step-shell'
import { cn } from '@/lib/utils'

type Props = {
  checklist: Record<string, boolean>
  onToggle: (id: string) => void
  onFinish: () => void
  busy?: boolean
}

export function ChecklistStep({ checklist, onToggle, onFinish, busy }: Props) {
  const allDone = GUIDED_CHECKLIST_ITEMS.every((item) => checklist[item.id])

  return (
    <StepShell
      title="Checklist final"
      subtitle="Confirme o que concluiu nesta missão."
    >
      <Card className="flex-1">
        <ul className="space-y-2">
          {GUIDED_CHECKLIST_ITEMS.map((item) => {
            const checked = Boolean(checklist[item.id])
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onToggle(item.id)}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left text-sm transition',
                    checked ? 'bg-chart-5/10 text-foreground' : 'bg-muted/50 text-muted-foreground',
                  )}
                  aria-pressed={checked}
                >
                  <span
                    className={cn(
                      'flex size-6 items-center justify-center rounded-full border',
                      checked
                        ? 'border-chart-5 bg-chart-5 text-white'
                        : 'border-border bg-background',
                    )}
                  >
                    {checked ? <Check className="size-3.5" /> : null}
                  </span>
                  {item.label}
                </button>
              </li>
            )
          })}
        </ul>
      </Card>

      <button
        type="button"
        disabled={busy}
        onClick={onFinish}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-4 text-sm font-semibold text-primary-foreground disabled:opacity-60"
      >
        Finalizar Sessão
        {!allDone ? (
          <span className="text-[10px] font-normal opacity-80">(mesmo incompleto)</span>
        ) : null}
      </button>
    </StepShell>
  )
}
