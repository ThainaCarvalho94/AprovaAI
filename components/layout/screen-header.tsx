'use client'

import type { ComponentType, ReactNode } from 'react'
import type { LucideProps } from 'lucide-react'
import { ChevronLeft } from 'lucide-react'

export function ScreenHeader({
  title,
  subtitle,
  onBack,
  action,
}: {
  title: string
  subtitle?: string
  onBack?: () => void
  action?: ReactNode
}) {
  return (
    <header className="flex items-center gap-3 px-5 pb-3 pt-1">
      {onBack ? (
        <button
          onClick={onBack}
          aria-label="Voltar"
          className="flex size-9 items-center justify-center rounded-full bg-muted text-foreground"
        >
          <ChevronLeft className="size-5" />
        </button>
      ) : null}
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-lg font-bold text-foreground">{title}</h1>
        {subtitle ? <p className="truncate text-sm text-muted-foreground">{subtitle}</p> : null}
      </div>
      {action}
    </header>
  )
}

export function HeaderIconButton({
  icon: Icon,
  label,
  onClick,
}: {
  icon: ComponentType<LucideProps>
  label: string
  onClick?: () => void
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      className="flex size-9 items-center justify-center rounded-full bg-muted text-foreground"
    >
      <Icon className="size-5" />
    </button>
  )
}
