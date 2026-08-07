'use client'

import { Layers } from 'lucide-react'
import { Card } from '@/components/shared'
import { EmptyState } from '@/modules/dashboard/components/empty-state'

export function FlashcardsSkeleton() {
  return (
    <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-5 pb-6">
      {Array.from({ length: 4 }).map((_, index) => (
        <Card key={index} className="animate-pulse">
          <div className="flex items-center gap-3">
            <span className="size-11 rounded-2xl bg-muted" />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="h-4 w-[66%] rounded bg-muted" />
              <div className="h-3 w-[50%] rounded bg-muted" />
            </div>
            <div className="h-8 w-8 rounded-full bg-muted" />
          </div>
        </Card>
      ))}
    </div>
  )
}

export function FlashcardsEmpty({ onAdd }: { onAdd: () => void }) {
  return (
    <Card>
      <EmptyState
        icon={Layers}
        title="Nenhum baralho ainda"
        description="Crie baralhos com cartões frente e verso para praticar com revisão espaçada."
      >
        <button
          type="button"
          onClick={onAdd}
          className="mt-2 rounded-2xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"
        >
          Criar baralho
        </button>
      </EmptyState>
    </Card>
  )
}
