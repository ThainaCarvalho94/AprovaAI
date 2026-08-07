'use client'

import type { MindMapCoachMatter } from '@/types/mindmap'
import { ProgressBar } from '@/components/shared'

type Props = {
  matters: MindMapCoachMatter[]
}

/** Visão Coach — Mapa do Edital com progresso real por matéria. */
export function MindMapCoachPanel({ matters }: Props) {
  if (matters.length === 0) {
    return (
      <p className="px-4 py-6 text-center text-xs text-muted-foreground">
        Nenhuma matéria habilitada neste concurso.
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-3 px-4 py-3">
      <div>
        <h3 className="text-sm font-semibold text-foreground">Mapa do Edital</h3>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Progresso real por matéria do concurso ativo.
        </p>
      </div>
      <ul className="flex flex-col gap-3">
        {matters.map((m) => (
          <li key={m.id}>
            <div className="mb-1 flex items-center justify-between gap-2">
              <span className="truncate text-sm font-medium text-foreground">
                {m.name}
              </span>
              <span className="shrink-0 text-xs font-semibold text-primary">
                {Math.round(m.progressPercent)}%
              </span>
            </div>
            <ProgressBar value={m.progressPercent} />
            <p className="mt-1 font-mono text-[10px] tracking-tight text-muted-foreground">
              {'█'.repeat(Math.round(m.progressPercent / 10))}
              {'░'.repeat(10 - Math.round(m.progressPercent / 10))}
            </p>
          </li>
        ))}
      </ul>
    </div>
  )
}
