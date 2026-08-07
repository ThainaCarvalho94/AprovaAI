'use client'

import { ChevronRight, Trash2 } from 'lucide-react'
import { APP_NAME, APP_VERSION } from '@/constants'
import { ScreenHeader } from '@/components/layout'
import { Toggle } from '@/components/shared'
import { settingsService } from '@/services'
import type { SettingsRow } from '@/types'
import { cn } from '@/lib/utils'

function Group({ title, rows }: { title: string; rows: SettingsRow[] }) {
  return (
    <div>
      <p className="mb-2 px-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {title}
      </p>
      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        {rows.map((r, i) => {
          const Icon = r.icon
          return (
            <div
              key={r.label}
              className={cn(
                'flex items-center gap-3 px-4 py-3.5',
                i !== 0 && 'border-t border-border',
              )}
            >
              <span className="flex size-9 items-center justify-center rounded-xl bg-muted text-foreground">
                <Icon className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-foreground">{r.label}</p>
                {r.desc ? <p className="text-xs text-muted-foreground">{r.desc}</p> : null}
              </div>
              {r.toggle ? (
                <Toggle defaultOn={r.on} />
              ) : (
                <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  {r.value}
                  <ChevronRight className="size-4" />
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function SettingsScreen({ onBack }: { onBack: () => void }) {
  const groups = settingsService.getGroups()

  return (
    <div className="flex flex-1 flex-col overflow-y-auto pt-1">
      <ScreenHeader title="Configurações" onBack={onBack} />

      <div className="flex flex-col gap-6 px-5 pb-6">
        {groups.map((group) => (
          <Group key={group.title} title={group.title} rows={group.rows} />
        ))}

        <button className="flex items-center justify-center gap-2 rounded-2xl border border-destructive/30 bg-destructive/5 py-3.5 text-sm font-semibold text-destructive">
          <Trash2 className="size-4" />
          Excluir conta
        </button>

        <p className="text-center text-xs text-muted-foreground">
          {APP_NAME} • Versão {APP_VERSION}
        </p>
      </div>
    </div>
  )
}
