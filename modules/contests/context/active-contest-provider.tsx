'use client'

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  type ReactNode,
} from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '@/modules/auth'
import { contestsKeys, invalidateContestScopedQueries } from '@/lib/react-query'
import { contestsService } from '@/services/contests.service'
import type { UserContest } from '@/types/contest'

type ActiveContestContextValue = {
  contests: UserContest[]
  activeContest: UserContest | null
  isLoading: boolean
  isError: boolean
  setActiveContest: (contestId: string) => Promise<void>
  refreshContests: () => Promise<void>
  hasContests: boolean
}

const ActiveContestContext = createContext<ActiveContestContextValue | null>(null)

export function ActiveContestProvider({ children }: { children: ReactNode }) {
  const { user, isAuthenticated } = useAuth()
  const queryClient = useQueryClient()
  const userId = user?.id ?? ''

  const listQuery = useQuery({
    queryKey: contestsKeys.userList(userId),
    queryFn: () => contestsService.listUserContests(userId),
    enabled: isAuthenticated && Boolean(userId),
  })

  const setActiveMutation = useMutation({
    mutationFn: (contestId: string) => contestsService.setActive(contestId),
    onSuccess: async () => {
      await invalidateContestScopedQueries(queryClient)
    },
  })

  const contests = listQuery.data ?? []
  const activeContest = useMemo(
    () => contests.find((c) => c.isActive) ?? null,
    [contests],
  )

  const setActiveContest = useCallback(
    async (contestId: string) => {
      await setActiveMutation.mutateAsync(contestId)
    },
    [setActiveMutation],
  )

  const refreshContests = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: contestsKeys.userList(userId) })
  }, [queryClient, userId])

  const value = useMemo<ActiveContestContextValue>(
    () => ({
      contests,
      activeContest,
      isLoading: listQuery.isLoading,
      isError: listQuery.isError,
      setActiveContest,
      refreshContests,
      hasContests: contests.length > 0,
    }),
    [
      contests,
      activeContest,
      listQuery.isLoading,
      listQuery.isError,
      setActiveContest,
      refreshContests,
    ],
  )

  return (
    <ActiveContestContext.Provider value={value}>{children}</ActiveContestContext.Provider>
  )
}

export function useActiveContest() {
  const context = useContext(ActiveContestContext)
  if (!context) {
    throw new Error('useActiveContest must be used within ActiveContestProvider')
  }
  return context
}
