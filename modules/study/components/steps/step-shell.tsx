'use client'

import type { ReactNode } from 'react'
import { Card } from '@/components/shared'
import { MarkdownRenderer } from '@/components/shared/markdown-renderer'
import { cn } from '@/lib/utils'

export function StepShell({
  title,
  subtitle,
  children,
  className,
}: {
  title: string
  subtitle?: string
  children: ReactNode
  className?: string
}) {
  return (
    <section
      className={cn(
        'flex min-h-[52vh] flex-col animate-in fade-in slide-in-from-right-2 duration-300',
        className,
      )}
      aria-labelledby="guided-step-title"
    >
      <div className="mb-4">
        <h2 id="guided-step-title" className="text-xl font-semibold tracking-tight text-foreground">
          {title}
        </h2>
        {subtitle ? (
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{subtitle}</p>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col">{children}</div>
    </section>
  )
}

export function MarkdownBlock({ content }: { content: string }) {
  return (
    <Card className="flex-1 overflow-y-auto">
      <MarkdownRenderer content={content} />
    </Card>
  )
}

export function EmptyStepHint({ message }: { message: string }) {
  return (
    <Card className="flex flex-1 items-center justify-center p-6 text-center">
      <p className="text-sm text-muted-foreground">{message}</p>
    </Card>
  )
}
