'use client'

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import type { StudyLaunchIntent } from '@/types'
import { bindClearPendingLaunch } from './study-launch-clear'

export { clearPendingLaunch } from './study-launch-clear'

type StudyLaunchContextValue = {
  pendingLaunch: StudyLaunchIntent | null
  requestLaunch: (intent: StudyLaunchIntent) => void
  clearPendingLaunch: () => void
}

const StudyLaunchContext = createContext<StudyLaunchContextValue | null>(null)

export function StudyLaunchProvider({ children }: { children: ReactNode }) {
  const [pendingLaunch, setPendingLaunch] = useState<StudyLaunchIntent | null>(null)

  const requestLaunch = useCallback((intent: StudyLaunchIntent) => {
    setPendingLaunch(intent)
  }, [])

  const clearPendingLaunch = useCallback(() => {
    setPendingLaunch(null)
  }, [])

  bindClearPendingLaunch(clearPendingLaunch)

  const value = useMemo(
    () => ({
      pendingLaunch,
      requestLaunch,
      clearPendingLaunch,
    }),
    [pendingLaunch, requestLaunch, clearPendingLaunch],
  )

  return (
    <StudyLaunchContext.Provider value={value}>{children}</StudyLaunchContext.Provider>
  )
}

export function useStudyLaunch() {
  const context = useContext(StudyLaunchContext)
  if (!context) {
    throw new Error('useStudyLaunch must be used within StudyLaunchProvider')
  }
  return context
}
