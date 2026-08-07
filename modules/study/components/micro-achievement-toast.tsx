'use client'

import { cn } from '@/lib/utils'

type Props = {
  icon: string
  label: string
  visible: boolean
}

export function MicroAchievementToast({ icon, label, visible }: Props) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'pointer-events-none fixed left-1/2 top-20 z-50 -translate-x-1/2 transition-all duration-300',
        visible
          ? 'translate-y-0 opacity-100'
          : 'pointer-events-none -translate-y-2 opacity-0',
      )}
    >
      <div className="flex items-center gap-2 rounded-2xl border border-border bg-card/95 px-4 py-2.5 shadow-lg backdrop-blur-md">
        <span className="text-base" aria-hidden>
          {icon}
        </span>
        <span className="text-sm font-medium text-foreground">{label}</span>
      </div>
    </div>
  )
}
