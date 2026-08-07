'use client'

import {
  NotebookPen,
  Pause,
  Play,
  LogOut,
  Focus,
} from 'lucide-react'
import { ProgressBar } from '@/components/shared'
import { formatTimerDisplay } from '@/lib/format/study'
import { cn } from '@/lib/utils'
import type { StudySessionStatus, StudyTimerSelection } from '@/types'

type Props = {
  selection: StudyTimerSelection
  status: StudySessionStatus
  elapsedSeconds: number
  remainingSeconds: number
  progressPercent: number
  stepLabel: string
  stepIndex: { current: number; total: number }
  onPause: () => void
  onResume: () => void
  onNotes: () => void
  onExit: () => void
}

export function GuidedSessionHeader({
  selection,
  status,
  elapsedSeconds,
  remainingSeconds,
  progressPercent,
  stepLabel,
  stepIndex,
  onPause,
  onResume,
  onNotes,
  onExit,
}: Props) {
  const isPaused = status === 'paused'

  return (
    <header
      className="sticky top-0 z-30 -mx-5 border-b border-border/80 bg-background/95 px-5 pb-3 pt-1 backdrop-blur-md"
      role="banner"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
            {selection.matterName}
          </p>
          <p className="truncate text-sm font-semibold text-foreground">
            {selection.topicName ?? selection.title ?? 'Missão'}
          </p>
          {selection.subtopicName ? (
            <p className="truncate text-xs text-muted-foreground">{selection.subtopicName}</p>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <span
            className={cn(
              'inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-semibold',
              isPaused
                ? 'bg-amber-500/15 text-amber-700'
                : 'bg-primary/10 text-primary',
            )}
          >
            <Focus className="size-3" aria-hidden />
            {isPaused ? 'Pausado' : 'Modo Foco'}
          </span>
        </div>
      </div>

      <div className="mt-2.5 grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl bg-muted/60 px-2 py-1.5">
          <p className="text-[10px] text-muted-foreground">Estudado</p>
          <p className="text-sm font-semibold tabular-nums text-foreground">
            {formatTimerDisplay(elapsedSeconds)}
          </p>
        </div>
        <div className="rounded-xl bg-muted/60 px-2 py-1.5">
          <p className="text-[10px] text-muted-foreground">Restante</p>
          <p className="text-sm font-semibold tabular-nums text-foreground">
            {formatTimerDisplay(remainingSeconds)}
          </p>
        </div>
        <div className="rounded-xl bg-muted/60 px-2 py-1.5">
          <p className="text-[10px] text-muted-foreground">Meta</p>
          <p className="text-sm font-semibold tabular-nums text-foreground">
            {selection.plannedMinutes} min
          </p>
        </div>
      </div>

      <div className="mt-2.5">
        <div className="mb-1 flex items-center justify-between text-[11px] text-muted-foreground">
          <span>
            Etapa {stepIndex.current} de {stepIndex.total} · {stepLabel}
          </span>
          <span className="font-medium text-foreground">{progressPercent}%</span>
        </div>
        <ProgressBar value={progressPercent} />
      </div>

      <div className="mt-2.5 flex items-center gap-2">
        <button
          type="button"
          onClick={isPaused ? onResume : onPause}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-muted py-2 text-xs font-semibold text-foreground transition hover:bg-muted/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label={isPaused ? 'Retomar sessão' : 'Pausar sessão'}
        >
          {isPaused ? <Play className="size-3.5 fill-current" /> : <Pause className="size-3.5" />}
          {isPaused ? 'Retomar' : 'Pausar'}
        </button>
        <button
          type="button"
          onClick={onNotes}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-muted py-2 text-xs font-semibold text-foreground transition hover:bg-muted/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Abrir anotações"
        >
          <NotebookPen className="size-3.5" />
          Anotações
        </button>
        <button
          type="button"
          onClick={onExit}
          className="flex items-center justify-center gap-1.5 rounded-xl border border-border px-3 py-2 text-xs font-semibold text-muted-foreground transition hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Sair da sessão"
        >
          <LogOut className="size-3.5" />
          Sair
        </button>
      </div>
    </header>
  )
}
