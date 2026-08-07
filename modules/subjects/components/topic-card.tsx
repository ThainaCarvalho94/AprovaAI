'use client'

import { ArrowRight } from 'lucide-react'
import { Card, ProgressBar } from '@/components/shared'
import { formatHours, formatLastReview } from '@/modules/subjects/lib/matter-utils'
import type { ContestTopic } from '@/types'
import { cn } from '@/lib/utils'

function statusTone(status: ContestTopic['status']) {
  switch (status) {
    case 'completed':
      return 'bg-chart-5/15 text-chart-5'
    case 'in_progress':
      return 'bg-primary/10 text-primary'
    case 'started':
      return 'bg-chart-4/15 text-chart-4'
    default:
      return 'bg-muted text-muted-foreground'
  }
}

export function TopicCard({
  topic,
  onStudy,
}: {
  topic: ContestTopic
  onStudy: () => void
}) {
  return (
    <Card className="transition-transform duration-200 active:scale-[0.99]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-foreground">{topic.name}</p>
          <span
            className={cn(
              'mt-1.5 inline-flex rounded-full px-2.5 py-1 text-[11px] font-medium',
              statusTone(topic.status),
            )}
          >
            {topic.statusLabel}
          </span>
        </div>
        <span className="text-sm font-semibold text-primary">{topic.completionPercent}%</span>
      </div>

      <ProgressBar value={topic.completionPercent} className="mt-3 transition-[width] duration-500" />

      <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs text-muted-foreground">
        <span>{formatHours(topic.hoursStudied)} estudadas</span>
        <span>{topic.questionsAnswered} questões</span>
        <span>{topic.flashcardsCount} flashcards</span>
        <span>Rev.: {formatLastReview(topic.lastReview)}</span>
      </div>

      <button
        type="button"
        onClick={onStudy}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-border bg-card px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-muted/60"
      >
        Estudar
        <ArrowRight className="size-4" />
      </button>
    </Card>
  )
}
