'use client'

import type {
  OfficialCommonMistake,
  OfficialExample,
  OfficialJurisprudence,
  OfficialLawReference,
  OfficialSummary,
  OfficialTheory,
  OfficialTip,
} from '@/types/official-content'
import { Card } from '@/components/shared'
import { MarkdownRenderer } from '@/components/shared/markdown-renderer'
import { EmptyStepHint, MarkdownBlock, StepShell } from './step-shell'

export function TheoryStep({ theory }: { theory: OfficialTheory | null }) {
  if (!theory) {
    return (
      <StepShell title="Teoria">
        <EmptyStepHint message="Teoria ainda não publicada para este subassunto." />
      </StepShell>
    )
  }

  return (
    <StepShell
      title="Teoria"
      subtitle={
        theory.estimatedReadingMinutes
          ? `Leitura estimada · ${theory.estimatedReadingMinutes} min`
          : theory.title
      }
    >
      <MarkdownBlock content={theory.markdownContent} />
    </StepShell>
  )
}

export function ExamplesStep({ examples }: { examples: OfficialExample[] }) {
  if (examples.length === 0) {
    return (
      <StepShell title="Exemplos">
        <EmptyStepHint message="Nenhum exemplo publicado." />
      </StepShell>
    )
  }

  return (
    <StepShell title="Exemplos" subtitle="Aplique a teoria em casos concretos.">
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto">
        {examples.map((example) => (
          <Card key={example.id}>
            <p className="mb-2 text-sm font-semibold text-foreground">{example.title}</p>
            <MarkdownRenderer content={example.markdownContent} />
          </Card>
        ))}
      </div>
    </StepShell>
  )
}

export function ComparisonsStep({ tips }: { tips: OfficialTip[] }) {
  if (tips.length === 0) {
    return (
      <StepShell title="Comparações">
        <EmptyStepHint message="Nenhuma comparação publicada." />
      </StepShell>
    )
  }

  return (
    <StepShell
      title="Comparações"
      subtitle="Dicas e contrastes para consolidar diferenças e semelhanças."
    >
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto">
        {tips.map((tip) => (
          <Card key={tip.id}>
            <p className="mb-2 text-sm font-semibold text-foreground">{tip.title}</p>
            <MarkdownRenderer content={tip.markdownContent} />
          </Card>
        ))}
      </div>
    </StepShell>
  )
}

export function MistakesStep({ mistakes }: { mistakes: OfficialCommonMistake[] }) {
  if (mistakes.length === 0) {
    return (
      <StepShell title="Pegadinhas">
        <EmptyStepHint message="Nenhuma pegadinha publicada." />
      </StepShell>
    )
  }

  return (
    <StepShell title="Pegadinhas" subtitle="Erros clássicos de prova — memorize e evite.">
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto">
        {mistakes.map((mistake) => (
          <Card key={mistake.id}>
            <p className="mb-2 text-sm font-semibold text-foreground">{mistake.title}</p>
            <MarkdownRenderer content={mistake.markdownContent} />
          </Card>
        ))}
      </div>
    </StepShell>
  )
}

export function SummaryContentStep({ summary }: { summary: OfficialSummary | null }) {
  if (!summary) {
    return (
      <StepShell title="Resumo">
        <EmptyStepHint message="Resumo ainda não publicado." />
      </StepShell>
    )
  }

  return (
    <StepShell title="Resumo" subtitle="Síntese rápida antes das questões.">
      <MarkdownBlock content={summary.markdownContent} />
    </StepShell>
  )
}

export function LawStep({ laws }: { laws: OfficialLawReference[] }) {
  if (laws.length === 0) {
    return (
      <StepShell title="Lei">
        <EmptyStepHint message="Nenhuma referência legal publicada." />
      </StepShell>
    )
  }

  return (
    <StepShell title="Lei" subtitle="Dispositivos oficiais deste subassunto.">
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto">
        {laws.map((law) => (
          <Card key={law.id}>
            <p className="mb-2 text-sm font-semibold text-foreground">
              {law.lawName}
              {law.article ? ` — ${law.article}` : ''}
            </p>
            <MarkdownRenderer content={law.markdownContent} />
            {law.url ? (
              <a
                href={law.url}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-block text-xs font-medium text-primary underline-offset-2 hover:underline"
              >
                Abrir referência
              </a>
            ) : null}
          </Card>
        ))}
      </div>
    </StepShell>
  )
}

export function JurisprudenceStep({
  jurisprudence,
}: {
  jurisprudence: OfficialJurisprudence[]
}) {
  if (jurisprudence.length === 0) {
    return (
      <StepShell title="Jurisprudência">
        <EmptyStepHint message="Nenhuma jurisprudência publicada." />
      </StepShell>
    )
  }

  return (
    <StepShell title="Jurisprudência" subtitle="Entendimentos dos tribunais.">
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto">
        {jurisprudence.map((item) => (
          <Card key={item.id} className="bg-muted/40">
            <p className="mb-1 text-xs font-semibold text-foreground">
              {item.court}
              {item.processNumber ? ` · ${item.processNumber}` : ''}
            </p>
            <p className="text-sm leading-relaxed text-muted-foreground">{item.summary}</p>
            {item.url ? (
              <a
                href={item.url}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-block text-xs font-medium text-primary underline-offset-2 hover:underline"
              >
                Ver julgado
              </a>
            ) : null}
          </Card>
        ))}
      </div>
    </StepShell>
  )
}
