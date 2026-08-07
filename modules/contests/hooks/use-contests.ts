'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '@/modules/auth'
import { contestsKeys, invalidateContestScopedQueries } from '@/lib/react-query'
import { contestsService } from '@/services/contests.service'
import type { CatalogFilters, UpdateContestSubjectInput, UpdateUserContestConfigInput } from '@/types'

export function useUserContests() {
  const { user } = useAuth()
  const userId = user?.id ?? ''
  const queryClient = useQueryClient()

  const listQuery = useQuery({
    queryKey: contestsKeys.userList(userId),
    queryFn: () => contestsService.listUserContests(userId),
    enabled: Boolean(userId),
  })

  const invalidateContests = async () => {
    await queryClient.invalidateQueries({ queryKey: contestsKeys.all })
  }

  const invalidateContestScoped = async () => {
    await invalidateContestScopedQueries(queryClient)
  }

  const setActive = useMutation({
    mutationFn: (id: string) => contestsService.setActive(id),
    onSuccess: invalidateContestScoped,
  })

  const duplicate = useMutation({
    mutationFn: (id: string) => contestsService.duplicate(id),
    onSuccess: invalidateContests,
  })

  const remove = useMutation({
    mutationFn: (id: string) => contestsService.delete(id),
    onSuccess: invalidateContestScoped,
  })

  return {
    contests: listQuery.data ?? [],
    isLoading: listQuery.isLoading,
    isError: listQuery.isError,
    setActive,
    duplicate,
    remove,
    refresh: invalidateContests,
  }
}

export function useOfficialCatalog(filters: CatalogFilters) {
  const filtersKey = JSON.stringify(filters)
  return useQuery({
    queryKey: contestsKeys.catalog(filtersKey),
    queryFn: () => contestsService.listOfficialContests(filters),
  })
}

export function useOfficialContestDetail(id: string | null) {
  return useQuery({
    queryKey: contestsKeys.officialDetail(id ?? ''),
    queryFn: () => contestsService.getOfficialContestDetail(id!),
    enabled: Boolean(id),
  })
}

export function useUserContestDetail(id: string | null) {
  return useQuery({
    queryKey: contestsKeys.userDetail(id ?? ''),
    queryFn: () => contestsService.getUserContest(id!),
    enabled: Boolean(id),
  })
}

export function useStartStudying() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (positionId: string) => contestsService.startStudying(positionId, true),
    onSuccess: async () => {
      await invalidateContestScopedQueries(queryClient)
    },
  })
}

export function useUpdateContestConfig(userContestId: string | null) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: {
      config: UpdateUserContestConfigInput
      subjects?: UpdateContestSubjectInput[]
    }) => {
      if (!userContestId) throw new Error('Concurso inválido')
      await contestsService.updateConfig(userContestId, input.config)
      if (input.subjects?.length) {
        await contestsService.updateSubjects(input.subjects)
      }
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: contestsKeys.all })
    },
  })
}

export function useOnboardingStatus() {
  const { user, isAuthenticated } = useAuth()
  const userId = user?.id ?? ''

  return useQuery({
    queryKey: contestsKeys.preferences(userId),
    queryFn: () => contestsService.getPreferences(userId),
    enabled: isAuthenticated && Boolean(userId),
  })
}
