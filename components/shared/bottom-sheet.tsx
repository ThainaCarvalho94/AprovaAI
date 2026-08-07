'use client'

import type { ReactNode } from 'react'
import { Card } from '@/components/shared/primitives'
import { cn } from '@/lib/utils'

export function BottomSheet({
  open,
  title,
  subtitle,
  onClose,
  children,
  className,
}: {
  open: boolean
  title?: string
  subtitle?: string
  onClose: () => void
  children: ReactNode
  className?: string
}) {
  if (!open) return null

  return (
    <div className="absolute inset-0 z-50 flex items-end justify-center bg-foreground/40">
      <button
        type="button"
        aria-label="Fechar"
        className="absolute inset-0 cursor-default"
        onClick={onClose}
      />
      <Card
        className={cn(
          'relative z-10 max-h-[78%] w-full animate-in slide-in-from-bottom-4 rounded-b-none rounded-t-3xl border-b-0 pb-8 shadow-lg',
          className,
        )}
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-muted-foreground/30" />
        {(title || subtitle) && (
          <div className="mb-4 px-1">
            {title ? (
              <h2 className="text-base font-semibold text-foreground">{title}</h2>
            ) : null}
            {subtitle ? (
              <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>
            ) : null}
          </div>
        )}
        <div className="overflow-y-auto">{children}</div>
      </Card>
    </div>
  )
}
