'use client'

import { useCallback, useState } from 'react'
import { AUTH_SCREENS, INITIAL_SCREEN } from '@/constants'
import type { Navigate, Screen } from '@/types'

export function useScreenNavigation(initial: Screen = INITIAL_SCREEN) {
  const [screen, setScreen] = useState<Screen>(initial)
  const go: Navigate = useCallback((s) => setScreen(s), [])
  const isAuth = AUTH_SCREENS.includes(screen)

  return { screen, go, isAuth } as const
}
