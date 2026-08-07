'use client'

import { Target } from 'lucide-react'
import { Card } from '@/components/shared'
import { MarkdownRenderer } from '@/components/shared/markdown-renderer'
import { formatMinutesLabel } from '@/lib/format/study'
import type { OfficialContentBundle } from '@/types/official-content'
import type { StudyTimerSelection } from '@/types'
import { StepShell } from './step-shell'

type Props = {
  selection: StudyTimerSelection
  bundle?: OfficialContentBundle | null
}

function theoryTeaser(markdown: string): string {
  const trimmed = markdown.trim()
  if (trimmed.length <= 480) return trimmed
  const cut = trimmed.slice(0, 480)
  const lastBreak = Math.max(cut.lastIndexOf('\n'), cut.lastIndexOf('. '))
  return `${cut.slice(0, lastBreak > 200 ? lastBreak + 1 : 480).trim()}…`
}

export function IntroStep({ selection, bundle }: Props) {
  const teaser = bundle?.theory?.markdownContent
    ? theoryTeaser(bundle.theory.markdownContent)
    : null

  return (
    <StepShell
      title="Introdução"
      subtitle="Conteúdo oficial do subassunto da missão."
    >
      <Card className="flex flex-1 flex-col gap-4 p-5">
        <div className="flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Target className="size-5" />
          </span>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Missão do Dia
            </p>
            <p className="text-base font-semibold text-foreground">{selection.objective}</p>
          </div>
        </div>

        <dl className="grid gap-3 text-sm">
          <div className="rounded-2xl bg-muted/60 px-3.5 py-3">
            <dt className="text-xs text-muted-foreground">Matéria</dt>
            <dd className="mt-0.5 font-medium text-foreground">{selection.matterName}</dd>
          </div>
          {selection.topicName ? (
            <div className="rounded-2xl bg-muted/60 px-3.5 py-3">
              <dt className="text-xs text-muted-foreground">Assunto</dt>
              <dd className="mt-0.5 font-medium text-foreground">{selection.topicName}</dd>
            </div>
          ) : null}
          {selection.subtopicName ? (
            <div className="rounded-2xl bg-muted/60 px-3.5 py-3">
              <dt className="text-xs text-muted-foreground">Subassunto</dt>
              <dd className="mt-0.5 font-medium text-foreground">{selection.subtopicName}</dd>
            </div>
          ) : null}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-muted/60 px-3.5 py-3">
              <dt className="text-xs text-muted-foreground">Tempo planejado</dt>
              <dd className="mt-0.5 font-semibold text-foreground">
                {formatMinutesLabel(selection.plannedMinutes)}
              </dd>
            </div>
            <div className="rounded-2xl bg-muted/60 px-3.5 py-3">
              <dt className="text-xs text-muted-foreground">Domínio atual</dt>
              <dd className="mt-0.5 font-semibold text-foreground">
                {selection.masteryPercent}%
              </dd>
            </div>
          </div>
        </dl>

        {teaser ? (
          <div className="rounded-2xl border border-border/80 bg-background px-3.5 py-3">
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Prévia da teoria oficial
            </p>
            <div className="text-sm leading-relaxed text-foreground">
              <MarkdownRenderer content={teaser} />
            </div>
          </div>
        ) : null}

        {bundle?.objectives && bundle.objectives.length > 0 ? (
          <div className="rounded-2xl bg-muted/60 px-3.5 py-3">
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Você vai dominar
            </p>
            <ul className="space-y-1.5">
              {bundle.objectives.slice(0, 4).map((objective) => (
                <li key={objective.id} className="text-sm text-foreground">
                  · {objective.title}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </Card>
    </StepShell>
  )
}
