'use client'

import { useEffect, useState } from 'react'
import { Settings, Target, Crown, ChevronRight, LogOut } from 'lucide-react'
import { ScreenHeader, HeaderIconButton } from '@/components/layout'
import { Card } from '@/components/shared'
import { useAuth } from '@/modules/auth/context/auth-provider'
import { useActiveContest } from '@/modules/contests'
import { profileService } from '@/services'
import type { Navigate } from '@/types'

function getDisplayName(user: {
  email?: string | null
  user_metadata?: Record<string, unknown>
}) {
  const metadataName =
    (typeof user.user_metadata?.full_name === 'string' && user.user_metadata.full_name) ||
    (typeof user.user_metadata?.name === 'string' && user.user_metadata.name)

  if (metadataName) return metadataName
  if (user.email) return user.email.split('@')[0]
  return 'Usuário'
}

function getInitials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export function ProfileScreen({ onNavigate }: { onNavigate: Navigate }) {
  const { user, signOut } = useAuth()
  const { activeContest } = useActiveContest()
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fallback = profileService.getUser()
  const name = user ? getDisplayName(user) : fallback.name
  const email = user?.email ?? fallback.email
  const initials = getInitials(name)
  const miniStats = profileService.getMiniStats()
  const menu = profileService.getMenu()
  const focusLabel = activeContest
    ? `${activeContest.positionName} — ${activeContest.organizationAcronym ?? activeContest.name}`
    : fallback.focus

  async function handleSignOut() {
    setError(null)
    setIsSigningOut(true)

    try {
      await signOut()
      onNavigate('login')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível sair.')
      setIsSigningOut(false)
    }
  }

  useEffect(() => {
    if (!user) return
    setIsSigningOut(false)
  }, [user])

  return (
    <div className="flex flex-1 flex-col overflow-y-auto pt-1">
      <ScreenHeader
        title="Perfil"
        action={
          <HeaderIconButton
            icon={Settings}
            label="Configurações"
            onClick={() => onNavigate('settings')}
          />
        }
      />

      <div className="flex flex-col gap-5 px-5 pb-6">
        <div className="flex flex-col items-center text-center">
          <span className="flex size-20 items-center justify-center rounded-full bg-accent text-xl font-bold text-primary">
            {initials || 'U'}
          </span>
          <h2 className="mt-3 text-lg font-bold text-foreground">{name}</h2>
          <p className="text-sm text-muted-foreground">{email}</p>
          <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-primary">
            <Target className="size-3.5" />
            Foco: {focusLabel}
          </span>
        </div>

        <Card className="flex flex-row items-center gap-3 bg-primary text-primary-foreground">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-primary-foreground/20">
            <Crown className="size-5" />
          </span>
          <div className="flex-1">
            <p className="text-sm font-semibold">Concurseiro IA Premium</p>
            <p className="text-xs text-primary-foreground/80">Questões e IA ilimitadas</p>
          </div>
          <button className="rounded-full bg-primary-foreground px-3.5 py-1.5 text-xs font-semibold text-primary">
            Assinar
          </button>
        </Card>

        <div className="grid grid-cols-3 gap-3">
          <Card className="p-3 text-center">
            <p className="text-lg font-bold text-foreground">{miniStats.studied}</p>
            <p className="text-xs text-muted-foreground">Estudadas</p>
          </Card>
          <Card className="p-3 text-center">
            <p className="text-lg font-bold text-foreground">{miniStats.streak}</p>
            <p className="text-xs text-muted-foreground">Dias seguidos</p>
          </Card>
          <Card className="p-3 text-center">
            <p className="text-lg font-bold text-foreground">{miniStats.accuracy}</p>
            <p className="text-xs text-muted-foreground">Acertos</p>
          </Card>
        </div>

        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          {menu.map((item, i) => {
            const Icon = item.icon
            return (
              <button
                key={item.label}
                onClick={() => item.screen && onNavigate(item.screen)}
                className={
                  'flex w-full items-center gap-3 px-4 py-3.5 text-left ' +
                  (i !== 0 ? 'border-t border-border' : '')
                }
              >
                <span className="flex size-9 items-center justify-center rounded-xl bg-muted text-foreground">
                  <Icon className="size-5" />
                </span>
                <span className="flex-1 text-sm font-medium text-foreground">{item.label}</span>
                <ChevronRight className="size-4 text-muted-foreground" />
              </button>
            )
          })}
        </div>

        {error ? (
          <p className="rounded-xl bg-destructive/10 px-3 py-2 text-center text-sm text-destructive" role="alert">
            {error}
          </p>
        ) : null}

        <button
          onClick={handleSignOut}
          disabled={isSigningOut}
          className="flex items-center justify-center gap-2 rounded-2xl border border-destructive/30 bg-destructive/5 py-3.5 text-sm font-semibold text-destructive disabled:opacity-60"
        >
          <LogOut className="size-4" />
          {isSigningOut ? 'Saindo…' : 'Sair da conta'}
        </button>
      </div>
    </div>
  )
}
