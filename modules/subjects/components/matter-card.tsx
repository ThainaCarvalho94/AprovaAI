'use client'

import { ArrowRight } from 'lucide-react'
import { DIFFICULTY_LABELS, PRIORITY_LABELS } from '@/constants'
import { Card, ProgressBar } from '@/components/shared'
import { formatHours } from '@/modules/subjects/lib/matter-utils'
import type { ContestMatter } from '@/types'

export function MatterCard({
  matter,
  onContinue,
}: {
  matter: ContestMatter
  onContinue: () => void
}) {
  const Icon = matter.icon
  const pct = matter.progressPercent
  const priorityLabel = PRIORITY_LABELS[matter.priority] ?? `Prioridade ${matter.priority}`
  const difficultyLabel = DIFFICULTY_LABELS[matter.difficulty]

  return (
    <Card className="transition-transform duration-200 active:scale-[0.99]">
      <button
        type="button"
        onClick={onContinue}
        className="w-full appearance-none border-0 bg-transparent p-0 text-left"
      >
        <div className="flex items-start gap-3">
          <span
            className={`flex size-11 shrink-0 items-center justify-center rounded-2xl ${matter.tint}`}
          >
            <Icon className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <p className="truncate text-sm font-semibold text-foreground">{matter.name}</p>
              <span className="shrink-0 text-sm font-semibold text-primary">{pct}%</span>
            </div>
            <ProgressBar value={pct} className="mt-2.5 transition-[width] duration-500" />
            <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs text-muted-foreground">
              <span>{formatHours(matter.hoursStudied)} estudadas</span>
              <span>
                {matter.topicsDone} de {matter.topicsTotal} assuntos
              </span>
              <span className="col-span-2">{matter.questionsAnswered} questões</span>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-accent px-2.5 py-1 text-[11px] font-medium text-primary">
                Prioridade {priorityLabel}
              </span>
              <span className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                {difficultyLabel}
              </span>
            </div>
          </div>
        </div>
      </button>
      <button
        type="button"
        onClick={onContinue}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-95"
      >
        Continuar
        <ArrowRight className="size-4" />
      </button>
    </Card>
  )
}
