'use client'

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { bindClearContestNavSelection } from './contest-nav-clear'

export { clearContestNavSelection } from './contest-nav-clear'

type ContestNavContextValue = {
  selectedOfficialContestId: string | null
  selectedUserContestId: string | null
  setSelectedOfficialContestId: (id: string | null) => void
  setSelectedUserContestId: (id: string | null) => void
}

const ContestNavContext = createContext<ContestNavContextValue | null>(null)

export function ContestNavProvider({ children }: { children: ReactNode }) {
  const [selectedOfficialContestId, setSelectedOfficialContestId] = useState<string | null>(
    null,
  )
  const [selectedUserContestId, setSelectedUserContestId] = useState<string | null>(null)

  const clearSelection = useCallback(() => {
    setSelectedOfficialContestId(null)
    setSelectedUserContestId(null)
  }, [])

  bindClearContestNavSelection(clearSelection)

  const value = useMemo(
    () => ({
      selectedOfficialContestId,
      selectedUserContestId,
      setSelectedOfficialContestId,
      setSelectedUserContestId,
    }),
    [selectedOfficialContestId, selectedUserContestId],
  )

  return <ContestNavContext.Provider value={value}>{children}</ContestNavContext.Provider>
}

export function useContestNav() {
  const context = useContext(ContestNavContext)
  if (!context) {
    throw new Error('useContestNav must be used within ContestNavProvider')
  }
  return context
}
