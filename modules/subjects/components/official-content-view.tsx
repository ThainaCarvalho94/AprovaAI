'use client'

import type { ReactNode } from 'react'
import {
  AlertTriangle,
  BookOpen,
  Brain,
  Gavel,
  Landmark,
  Lightbulb,
  ListChecks,
  PlayCircle,
  Scale,
} from 'lucide-react'
import { Card } from '@/components/shared'
import { MarkdownRenderer } from '@/components/shared/markdown-renderer'
import { EmptyState } from '@/modules/dashboard/components/empty-state'
import { SubjectsSkeleton } from '@/modules/subjects/components/subjects-states'
import { MindMapRenderer } from '@/modules/mindmaps'
import type { OfficialContentBundle } from '@/types/official-content'

function ContentSection({
  icon,
  title,
  children,
}: {
  icon: string
  title: string
  children: ReactNode
}) {
  return (
    <Card className="animate-in fade-in duration-300">
      <h3 className="mb-3 text-sm font-semibold text-foreground">
        <span className="mr-1.5" aria-hidden>
          {icon}
        </span>
        {title}
      </h3>
      {children}
    </Card>
  )
}

export function OfficialContentView({
  bundle,
  isLoading,
  isError,
}: {
  bundle: OfficialContentBundle | undefined
  isLoading: boolean
  isError: boolean
}) {
  if (isLoading) {
    return <SubjectsSkeleton rows={4} />
  }

  if (isError) {
    return (
      <Card>
        <EmptyState
          icon={BookOpen}
          title="Não foi possível carregar o conteúdo"
          description="Tente novamente em instantes."
        />
      </Card>
    )
  }

  if (!bundle?.hasContent) {
    return (
      <Card className="animate-in fade-in duration-300">
        <EmptyState
          icon={BookOpen}
          title="Este conteúdo ainda não foi publicado."
          description="Em breve a teoria, exemplos e materiais oficiais deste subassunto estarão disponíveis aqui."
        />
      </Card>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      {bundle.theory ? (
        <ContentSection icon="📖" title="Teoria">
          <MarkdownRenderer content={bundle.theory.markdownContent} />
          {bundle.theory.estimatedReadingMinutes ? (
            <p className="mt-3 text-[11px] text-muted-foreground">
              Leitura estimada: {bundle.theory.estimatedReadingMinutes} min
            </p>
          ) : null}
        </ContentSection>
      ) : null}

      {bundle.objectives.length > 0 ? (
        <ContentSection icon="🎯" title="Objetivos de aprendizagem">
          <ul className="space-y-2">
            {bundle.objectives.map((objective) => (
              <li
                key={objective.id}
                className="flex items-start gap-2 text-sm text-muted-foreground"
              >
                <ListChecks className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>
                  <span className="font-medium text-foreground">{objective.title}</span>
                  {objective.description ? (
                    <span className="mt-0.5 block text-xs leading-relaxed">
                      {objective.description}
                    </span>
                  ) : null}
                </span>
              </li>
            ))}
          </ul>
        </ContentSection>
      ) : null}

      {bundle.examples.length > 0 ? (
        <ContentSection icon="💡" title="Exemplos">
          <div className="flex flex-col gap-4">
            {bundle.examples.map((example) => (
              <div key={example.id}>
                <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-foreground">
                  <Lightbulb className="size-3.5 text-primary" />
                  {example.title}
                </p>
                <MarkdownRenderer content={example.markdownContent} />
              </div>
            ))}
          </div>
        </ContentSection>
      ) : null}

      {bundle.mistakes.length > 0 ? (
        <ContentSection icon="⚠" title="Pegadinhas">
          <div className="flex flex-col gap-4">
            {bundle.mistakes.map((mistake) => (
              <div key={mistake.id}>
                <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-foreground">
                  <AlertTriangle className="size-3.5 text-amber-600" />
                  {mistake.title}
                </p>
                <MarkdownRenderer content={mistake.markdownContent} />
              </div>
            ))}
          </div>
        </ContentSection>
      ) : null}

      {bundle.tips.length > 0 ? (
        <ContentSection icon="💬" title="Dicas">
          <div className="flex flex-col gap-4">
            {bundle.tips.map((tip) => (
              <div key={tip.id}>
                <p className="mb-2 text-xs font-semibold text-foreground">{tip.title}</p>
                <MarkdownRenderer content={tip.markdownContent} />
              </div>
            ))}
          </div>
        </ContentSection>
      ) : null}

      {bundle.summary ? (
        <ContentSection icon="📚" title="Resumo">
          <MarkdownRenderer content={bundle.summary.markdownContent} />
        </ContentSection>
      ) : null}

      {bundle.laws.length > 0 ? (
        <ContentSection icon="⚖" title="Leis relacionadas">
          <div className="flex flex-col gap-4">
            {bundle.laws.map((law) => (
              <div key={law.id}>
                <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-foreground">
                  <Scale className="size-3.5 text-primary" />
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
              </div>
            ))}
          </div>
        </ContentSection>
      ) : null}

      {bundle.jurisprudence.length > 0 ? (
        <ContentSection icon="🏛" title="Jurisprudência">
          <div className="flex flex-col gap-4">
            {bundle.jurisprudence.map((item) => (
              <div key={item.id} className="rounded-xl bg-muted/60 px-3 py-3">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                  <Landmark className="size-3.5 text-primary" />
                  {item.court}
                  {item.processNumber ? ` · ${item.processNumber}` : ''}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {item.summary}
                </p>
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
              </div>
            ))}
          </div>
        </ContentSection>
      ) : null}

      {bundle.videos.length > 0 ? (
        <ContentSection icon="📺" title="Vídeos">
          <ul className="space-y-2.5">
            {bundle.videos.map((video) => (
              <li key={video.id}>
                <a
                  href={video.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-start gap-2.5 rounded-xl border border-border bg-card px-3 py-2.5 transition-colors hover:bg-muted/50"
                >
                  <PlayCircle className="mt-0.5 size-5 shrink-0 text-primary" />
                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-foreground">
                      {video.title}
                    </span>
                    <span className="mt-0.5 block text-[11px] text-muted-foreground">
                      {video.provider}
                      {video.durationMinutes
                        ? ` · ${video.durationMinutes} min`
                        : ''}
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </ContentSection>
      ) : null}

      {bundle.mindMaps.length > 0 ? (
        <ContentSection icon="🧠" title="Mapa Mental">
          <div className="flex flex-col gap-3">
            {bundle.mindMaps.map((map) => (
              <figure key={map.id} className="overflow-hidden rounded-xl border border-border">
                <div className="flex items-center gap-1.5 border-b border-border bg-muted/50 px-3 py-2">
                  <Brain className="size-3.5 text-primary" />
                  <figcaption className="text-xs font-medium text-foreground">
                    {map.title}
                  </figcaption>
                </div>
                <MindMapRenderer map={map} />
              </figure>
            ))}
          </div>
        </ContentSection>
      ) : null}
    </div>
  )
}
