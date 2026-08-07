'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/client'
import {
  handleAuthSignedOut,
  logoutAndResetSession,
} from '@/platform/session/auth-session-wiring'
import { authService, type SignInInput, type SignUpInput } from '@/services/auth.service'

type AuthContextValue = {
  user: User | null
  session: Session | null
  isLoading: boolean
  isAuthenticated: boolean
  signIn: (input: SignInInput) => Promise<void>
  signUp: (input: SignUpInput) => Promise<{ session: Session | null }>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const supabase = useMemo(() => createClient(), [])
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  /** userId da sessão corrente — preservado para SIGNED_OUT / revogação remota. */
  const lastUserIdRef = useRef<string | null>(null)

  useEffect(() => {
    let mounted = true

    async function clearLocalAuthSession() {
      try {
        await supabase.auth.signOut({ scope: 'local' })
      } catch {
        // Best-effort: storage pode já estar inconsistente.
      }
      if (typeof window !== 'undefined') {
        const keysToRemove: string[] = []
        for (let i = 0; i < window.localStorage.length; i += 1) {
          const key = window.localStorage.key(i)
          if (key && /^sb-.*-auth-token/.test(key)) {
            keysToRemove.push(key)
          }
        }
        keysToRemove.forEach((key) => window.localStorage.removeItem(key))
      }
      if (!mounted) return
      setSession(null)
      setUser(null)
      lastUserIdRef.current = null
      setIsLoading(false)
    }

    // Recuperação manual: http://localhost:3000/?clearAuth=1
    const shouldClearAuth =
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).has('clearAuth')

    let bootTimeoutId: ReturnType<typeof setTimeout> | undefined

    const boot = shouldClearAuth
      ? clearLocalAuthSession().then(() => {
          if (typeof window === 'undefined') return
          const url = new URL(window.location.href)
          url.searchParams.delete('clearAuth')
          window.history.replaceState({}, '', url.pathname + url.search + url.hash)
        })
      : Promise.race([
          supabase.auth.getSession(),
          new Promise<never>((_, reject) => {
            bootTimeoutId = setTimeout(() => reject(new Error('auth boot timeout')), 8000)
          }),
        ])
          .then(({ data, error }) => {
            if (!mounted) return
            // Refresh token inválido / rede / sessão irrecuperável — limpa local
            // e evita loop de TypeError: Failed to fetch no auto-refresh.
            if (error) {
              const msg = (error.message ?? '').toLowerCase()
              const unrecoverable =
                msg.includes('refresh token') ||
                msg.includes('invalid claim') ||
                msg.includes('session missing') ||
                msg.includes('failed to fetch') ||
                msg.includes('network') ||
                msg.includes('fetch failed') ||
                error.name === 'AuthSessionMissingError' ||
                error.name === 'AuthRetryableFetchError'
              if (unrecoverable) {
                return clearLocalAuthSession()
              }
            }
            setSession(data.session)
            setUser(data.session?.user ?? null)
            lastUserIdRef.current = data.session?.user?.id ?? null
            setIsLoading(false)
          })
          .finally(() => {
            if (bootTimeoutId !== undefined) clearTimeout(bootTimeoutId)
          })

    void boot.catch(() => {
      if (!mounted) return
      return clearLocalAuthSession()
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (event === 'SIGNED_OUT') {
        // Revogação remota ou eco do signOut local — Reset idempotente (PLA-02 §12).
        handleAuthSignedOut(lastUserIdRef.current)
        lastUserIdRef.current = null
      } else if (nextSession?.user?.id) {
        lastUserIdRef.current = nextSession.user.id
      }

      setSession(nextSession)
      setUser(nextSession?.user ?? null)
      setIsLoading(false)
    })

    return () => {
      mounted = false
      if (bootTimeoutId !== undefined) clearTimeout(bootTimeoutId)
      subscription.unsubscribe()
    }
  }, [supabase])

  const signIn = useCallback(async (input: SignInInput) => {
    await authService.signIn(input)
  }, [])

  const signUp = useCallback(async (input: SignUpInput) => {
    const data = await authService.signUp(input)
    return { session: data.session }
  }, [])

  const signOut = useCallback(async () => {
    const userId = user?.id ?? lastUserIdRef.current
    // PLA-02: Session Reset antes do encerramento da identidade.
    // Falha de owner não bloqueia signOutIdentity (contrato PR-05).
    await logoutAndResetSession({
      userId,
      signOutIdentity: () => authService.signOut(),
    })
  }, [user])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      session,
      isLoading,
      isAuthenticated: Boolean(user),
      signIn,
      signUp,
      signOut,
    }),
    [user, session, isLoading, signIn, signUp, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
