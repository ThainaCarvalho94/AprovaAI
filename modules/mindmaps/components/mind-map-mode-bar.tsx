'use client'

import type { MindMapViewMode } from '@/types/mindmap'

const MODES: Array<{ id: MindMapViewMode; label: string; hint: string }> = [
  { id: 'progress', label: 'Progresso', hint: 'Status de cada subassunto' },
  { id: 'review', label: 'Revisão', hint: 'Pendentes e revisão vencida' },
  { id: 'path', label: 'Percurso', hint: 'Sequência do Learning Engine' },
  { id: 'concurso', label: 'Concurso', hint: 'Cobrança no edital' },
  { id: 'desempenho', label: 'Desempenho', hint: 'Domínio alto/médio/baixo' },
  { id: 'mission', label: 'Missão', hint: 'Missão do Dia' },
  { id: 'coach', label: 'Coach', hint: 'Mapa do Edital' },
]

type Props = {
  mode: MindMapViewMode
  onChange: (mode: MindMapViewMode) => void
}

export function MindMapModeBar({ mode, onChange }: Props) {
  return (
    <div className="flex gap-1.5 overflow-x-auto border-b border-border px-2 py-1.5">
      {MODES.map((m) => {
        const active = m.id === mode
        return (
          <button
            key={m.id}
            type="button"
            title={m.hint}
            onClick={() => onChange(m.id)}
            className={
              active
                ? 'shrink-0 rounded-full bg-primary px-3 py-1 text-[11px] font-semibold text-primary-foreground'
                : 'shrink-0 rounded-full border border-border bg-card px-3 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground'
            }
          >
            {m.label}
          </button>
        )
      })}
    </div>
  )
}
