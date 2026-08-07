'use client'

import type { ReactNode } from 'react'
import { Card } from '@/components/shared'

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  destructive,
  isLoading,
  onConfirm,
  onCancel,
  children,
}: {
  open: boolean
  title: string
  description?: string
  confirmLabel?: string
  cancelLabel?: string
  destructive?: boolean
  isLoading?: boolean
  onConfirm: () => void
  onCancel: () => void
  children?: ReactNode
}) {
  if (!open) return null

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-foreground/40 px-6">
      <button
        type="button"
        aria-label="Fechar"
        className="absolute inset-0 cursor-default"
        onClick={onCancel}
        disabled={isLoading}
      />
      <Card className="relative z-10 w-full max-w-sm shadow-lg">
        <h2 className="text-base font-semibold text-foreground">{title}</h2>
        {description ? (
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        ) : null}
        {children}
        <div className="mt-5 flex gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="flex-1 rounded-2xl border border-border bg-card py-3 text-sm font-semibold text-foreground disabled:opacity-60"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={
              'flex-1 rounded-2xl py-3 text-sm font-semibold text-primary-foreground disabled:opacity-60 ' +
              (destructive ? 'bg-destructive' : 'bg-primary')
            }
          >
            {isLoading ? 'Aguarde…' : confirmLabel}
          </button>
        </div>
      </Card>
    </div>
  )
}
