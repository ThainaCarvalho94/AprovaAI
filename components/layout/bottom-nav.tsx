'use client'

import { BOTTOM_NAV_ITEMS } from '@/constants'
import type { Screen } from '@/types'
import { cn } from '@/lib/utils'

export function BottomNav({
  active,
  onNavigate,
}: {
  active: Screen
  onNavigate: (screen: Screen) => void
}) {
  return (
    <nav className="border-t border-border bg-card/95 px-2 pb-6 pt-2 backdrop-blur">
      <ul className="flex items-center justify-around">
        {BOTTOM_NAV_ITEMS.map((item) => {
          const isActive = active === item.key
          const Icon = item.icon
          return (
            <li key={item.key}>
              <button
                onClick={() => onNavigate(item.key)}
                className={cn(
                  'flex w-16 flex-col items-center gap-1 rounded-xl py-1.5 text-[11px] font-medium transition-colors',
                  isActive ? 'text-primary' : 'text-muted-foreground',
                )}
                aria-current={isActive ? 'page' : undefined}
              >
                <span
                  className={cn(
                    'flex size-9 items-center justify-center rounded-xl transition-colors',
                    isActive ? 'bg-accent' : 'bg-transparent',
                  )}
                >
                  <Icon className="size-5" />
                </span>
                {item.label}
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
