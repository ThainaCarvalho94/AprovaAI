'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '@/modules/auth'
import { useActiveContest } from '@/modules/contests'
import { STRUCTURAL_STALE_MS, knowledgeKeys, subjectsKeys } from '@/lib/react-query'
import { mattersService } from '@/services/matters.service'
import {
  invalidateSubjectsEnsureCache,
} from '@/repositories/subjects.repository'
import { topicFromTree } from '@/modules/subjects/lib/topic-from-tree'
import type { ContestMatter, ContestTopic } from '@/types'
import type { ContestTopicTree } from '@/types/knowledge'

function useSubjectsUserId() {
  const { user, isAuthenticated } = useAuth()
  return {
    userId: user?.id,
    enabled: Boolean(isAuthenticated && user?.id),
  }
}

function seedTopicsCache(
  queryClient: ReturnType<typeof useQueryClient>,
  userId: string,
  matters: ContestMatter[],
) {
  for (const matter of matters) {
    queryClient.setQueryData(subjectsKeys.topics(userId, matter.id), {
      matter,
      topics: matter.topics,
    })
    for (const topic of matter.topics) {
      queryClient.setQueryData(subjectsKeys.topic(userId, topic.id), topic)
    }
  }
}

function findTopicInMattersCache(
  queryClient: ReturnType<typeof useQueryClient>,
  userId: string,
  contestId: string | undefined,
  topicId: string,
): ContestTopic | undefined {
  if (contestId) {
    const matters = queryClient.getQueryData<ContestMatter[]>(
      subjectsKeys.matters(userId, contestId),
    )
    for (const matter of matters ?? []) {
      const found = matter.topics.find((t) => t.id === topicId)
      if (found) return found
    }
  }

  const tree = queryClient.getQueryData<ContestTopicTree>(
    knowledgeKeys.topicTree(userId, topicId),
  )
  if (tree) return topicFromTree(tree)

  return undefined
}

/** Lista matérias do concurso ativo (módulo Matérias) — dono de subjectsKeys.matters. */
export function useContestMatters() {
  const { userId, enabled } = useSubjectsUserId()
  const { activeContest } = useActiveContest()
  const queryClient = useQueryClient()
  const contestId = activeContest?.id

  return useQuery({
    queryKey: subjectsKeys.matters(userId ?? 'anonymous', contestId ?? 'none'),
    queryFn: async () => {
      const matters = await mattersService.listByContest(contestId!, userId)
      if (userId) seedTopicsCache(queryClient, userId, matters)
      return matters
    },
    enabled: enabled && Boolean(contestId),
    staleTime: STRUCTURAL_STALE_MS,
  })
}

export function useContestMatter(contestSubjectId: string | null) {
  const { userId, enabled } = useSubjectsUserId()
  const { activeContest } = useActiveContest()
  const queryClient = useQueryClient()
  const contestId = activeContest?.id

  return useQuery({
    queryKey: subjectsKeys.topics(userId ?? 'anonymous', contestSubjectId ?? 'none'),
    queryFn: async () => {
      const matter = await mattersService.getMatter(contestSubjectId!, userId)
      if (matter && userId) {
        seedTopicsCache(queryClient, userId, [matter])
      }
      return {
        matter,
        topics: matter?.topics ?? [],
      }
    },
    initialData: () => {
      if (!userId || !contestSubjectId || !contestId) return undefined
      const matters = queryClient.getQueryData<ContestMatter[]>(
        subjectsKeys.matters(userId, contestId),
      )
      const matter = matters?.find((item) => item.id === contestSubjectId)
      if (!matter) return undefined
      return { matter, topics: matter.topics }
    },
    initialDataUpdatedAt: () => {
      if (!userId || !contestId) return undefined
      return queryClient.getQueryState(subjectsKeys.matters(userId, contestId))?.dataUpdatedAt
    },
    enabled: enabled && Boolean(contestSubjectId),
    staleTime: STRUCTURAL_STALE_MS,
  })
}

export function useContestTopic(topicId: string | null) {
  const { userId, enabled } = useSubjectsUserId()
  const { activeContest } = useActiveContest()
  const queryClient = useQueryClient()
  const contestId = activeContest?.id

  return useQuery({
    queryKey: subjectsKeys.topic(userId ?? 'anonymous', topicId ?? 'none'),
    queryFn: () => mattersService.getTopic(topicId!, userId),
    initialData: () => {
      if (!userId || !topicId) return undefined
      return findTopicInMattersCache(queryClient, userId, contestId, topicId)
    },
    initialDataUpdatedAt: () => {
      if (!userId || !topicId) return undefined
      const treeState = queryClient.getQueryState(knowledgeKeys.topicTree(userId, topicId))
      if (treeState?.dataUpdatedAt) return treeState.dataUpdatedAt
      if (!contestId) return undefined
      return queryClient.getQueryState(subjectsKeys.matters(userId, contestId))?.dataUpdatedAt
    },
    enabled: enabled && Boolean(topicId),
    staleTime: STRUCTURAL_STALE_MS,
  })
}

export function useRefreshContestMatters() {
  const { userId } = useSubjectsUserId()
  const { activeContest } = useActiveContest()
  const queryClient = useQueryClient()
  const contestId = activeContest?.id

  return useMutation({
    mutationFn: async () => {
      if (!contestId || !userId) return [] as ContestMatter[]
      // Refresh forçado: re-provisiona e relê (setQueryData — sem invalidate extra).
      invalidateSubjectsEnsureCache(contestId)
      await mattersService.ensureTopics(contestId)
      const matters = await mattersService.listByContest(contestId, userId)
      seedTopicsCache(queryClient, userId, matters)
      return matters
    },
    onSuccess: (matters) => {
      if (!userId || !contestId) return
      queryClient.setQueryData(subjectsKeys.matters(userId, contestId), matters)
    },
  })
}
