import type { ComponentType, ReactNode } from 'react'
import type { LucideProps } from 'lucide-react'
import { cn } from '@/lib/utils'

type Icon = ComponentType<LucideProps>

/* Card ---------------------------------------------------------------- */
export function Card({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-border bg-card p-4 shadow-sm',
        className,
      )}
    >
      {children}
    </div>
  )
}

/* Section header ------------------------------------------------------ */
export function SectionHeader({
  title,
  action,
}: {
  title: string
  action?: string
}) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2 className="text-base font-semibold text-foreground">{title}</h2>
      {action ? (
        <button className="text-sm font-medium text-primary">{action}</button>
      ) : null}
    </div>
  )
}

/* Progress bar -------------------------------------------------------- */
export function ProgressBar({
  value,
  className,
  trackClassName,
}: {
  value: number
  className?: string
  trackClassName?: string
}) {
  return (
    <div
      className={cn('h-2.5 w-full overflow-hidden rounded-full bg-muted', trackClassName)}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={cn('h-full rounded-full bg-primary transition-all', className)}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  )
}

/* Stat card ----------------------------------------------------------- */
export function StatCard({
  icon: IconEl,
  label,
  value,
  hint,
  tint = 'primary',
}: {
  icon: Icon
  label: string
  value: string
  hint?: string
  tint?: 'primary' | 'blue' | 'teal' | 'green'
}) {
  const tints: Record<string, string> = {
    primary: 'bg-accent text-primary',
    blue: 'bg-chart-2/15 text-chart-2',
    teal: 'bg-chart-3/15 text-chart-3',
    green: 'bg-chart-5/15 text-chart-5',
  }
  return (
    <Card className="flex flex-col gap-2">
      <span className={cn('flex size-9 items-center justify-center rounded-xl', tints[tint])}>
        <IconEl className="size-5" />
      </span>
      <div>
        <p className="text-2xl font-bold leading-tight text-foreground">{value}</p>
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
      </div>
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </Card>
  )
}

/* Pill / chip --------------------------------------------------------- */
export function Pill({
  children,
  active,
  className,
}: {
  children: ReactNode
  active?: boolean
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors',
        active
          ? 'bg-primary text-primary-foreground'
          : 'bg-muted text-muted-foreground',
        className,
      )}
    >
      {children}
    </span>
  )
}

/* Icon bubble --------------------------------------------------------- */
export function IconBubble({
  icon: IconEl,
  className,
}: {
  icon: Icon
  className?: string
}) {
  return (
    <span
      className={cn(
        'flex size-11 shrink-0 items-center justify-center rounded-2xl bg-accent text-primary',
        className,
      )}
    >
      <IconEl className="size-5" />
    </span>
  )
}
