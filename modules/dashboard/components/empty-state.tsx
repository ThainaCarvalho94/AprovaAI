import type { ComponentType, ReactNode } from 'react'
import type { LucideProps } from 'lucide-react'
import { cn } from '@/lib/utils'

type Icon = ComponentType<LucideProps>

export function EmptyState({
  icon: IconEl,
  title,
  description,
  className,
  children,
}: {
  icon: Icon
  title: string
  description?: string
  className?: string
  children?: ReactNode
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-2 px-2 py-6 text-center',
        className,
      )}
    >
      <span className="flex size-11 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
        <IconEl className="size-5" />
      </span>
      <div className="flex flex-col gap-1">
        <p className="text-sm font-semibold text-foreground">{title}</p>
        {description ? (
          <p className="text-xs leading-relaxed text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {children}
    </div>
  )
}
