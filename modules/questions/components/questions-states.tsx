'use client'

import { BookOpenCheck } from 'lucide-react'
import { Card } from '@/components/shared'
import { EmptyState } from '@/modules/dashboard/components/empty-state'

export function QuestionsSkeleton() {
  return (
    <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-5 pb-6">
      <div className="h-2 w-full animate-pulse rounded-full bg-muted" />
      <div className="flex gap-2">
        <div className="h-7 w-24 animate-pulse rounded-full bg-muted" />
        <div className="h-7 w-16 animate-pulse rounded-full bg-muted" />
      </div>
      <Card className="animate-pulse">
        <div className="space-y-2">
          <div className="h-4 w-full rounded bg-muted" />
          <div className="h-4 w-[90%] rounded bg-muted" />
          <div className="h-4 w-[75%] rounded bg-muted" />
        </div>
      </Card>
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="h-14 animate-pulse rounded-2xl border border-border bg-card"
        />
      ))}
    </div>
  )
}

export function QuestionsEmpty({ onRetry }: { onRetry?: () => void }) {
  return (
    <div className="flex flex-1 items-center px-5 pb-6">
      <Card className="w-full">
        <EmptyState
          icon={BookOpenCheck}
          title="Nenhuma questão disponível"
          description="Ainda não há questões ativas no banco. Tente novamente em instantes."
        >
          {onRetry ? (
            <button
              type="button"
              onClick={onRetry}
              className="mt-2 rounded-2xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"
            >
              Tentar novamente
            </button>
          ) : null}
        </EmptyState>
      </Card>
    </div>
  )
}
