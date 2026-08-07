'use client'

import { BookOpen, ListTree } from 'lucide-react'
import { Card } from '@/components/shared'
import { EmptyState } from '@/modules/dashboard/components/empty-state'

export function SubjectsSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="flex flex-1 flex-col gap-3 px-5 pb-6">
      {Array.from({ length: rows }).map((_, index) => (
        <Card key={index} className="animate-pulse">
          <div className="flex items-center gap-3">
            <span className="size-11 rounded-2xl bg-muted" />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="h-4 w-[66%] rounded bg-muted" />
              <div className="h-3 w-[50%] rounded bg-muted" />
            </div>
            <div className="h-4 w-8 rounded bg-muted" />
          </div>
          <div className="mt-3 h-2.5 w-full rounded-full bg-muted" />
          <div className="mt-3 flex gap-2">
            <div className="h-3 w-16 rounded bg-muted" />
            <div className="h-3 w-20 rounded bg-muted" />
          </div>
        </Card>
      ))}
    </div>
  )
}

export function SubjectsEmpty({
  title = 'Nenhuma matéria neste concurso',
  description = 'Selecione ou configure um concurso ativo para ver as matérias do edital.',
  actionLabel,
  onAction,
}: {
  title?: string
  description?: string
  actionLabel?: string
  onAction?: () => void
}) {
  return (
    <Card>
      <EmptyState icon={BookOpen} title={title} description={description}>
        {actionLabel && onAction ? (
          <button
            type="button"
            onClick={onAction}
            className="mt-2 rounded-2xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"
          >
            {actionLabel}
          </button>
        ) : null}
      </EmptyState>
    </Card>
  )
}

export function TopicsEmpty() {
  return (
    <Card>
      <EmptyState
        icon={ListTree}
        title="Nenhum assunto cadastrado"
        description="Esta matéria ainda não possui assuntos para estudar."
      />
    </Card>
  )
}
