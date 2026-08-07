'use client'

import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '@/modules/auth'
import { STRUCTURAL_STALE_MS, knowledgeKeys, subjectsKeys } from '@/lib/react-query'
import { knowledgeService } from '@/services/knowledge.service'
import { topicFromTree } from '@/modules/subjects/lib/topic-from-tree'
import type { ContestSubtopic, ContestTopicTree } from '@/types/knowledge'

function useKnowledgeUserId() {
  const { user, isAuthenticated } = useAuth()
  return {
    userId: user?.id,
    enabled: Boolean(isAuthenticated && user?.id),
  }
}

function seedFromTopicTree(
  queryClient: ReturnType<typeof useQueryClient>,
  userId: string,
  tree: ContestTopicTree,
) {
  queryClient.setQueryData(subjectsKeys.topic(userId, tree.id), topicFromTree(tree))
  queryClient.setQueryData(knowledgeKeys.subtopics(userId, tree.id), tree.subtopics)
  for (const subtopic of tree.subtopics) {
    queryClient.setQueryData(knowledgeKeys.subtopic(userId, subtopic.id), subtopic)
    queryClient.setQueryData(
      knowledgeKeys.objectives(userId, subtopic.id),
      subtopic.objectives,
    )
  }
}

export function useContestTopicTrees(contestSubjectId: string | null) {
  const { userId, enabled } = useKnowledgeUserId()
  const queryClient = useQueryClient()

  return useQuery({
    queryKey: knowledgeKeys.topicTrees(userId ?? 'anonymous', contestSubjectId ?? 'none'),
    queryFn: async () => {
      const trees = await knowledgeService.listTopicTrees(contestSubjectId!, userId)
      if (userId) {
        for (const tree of trees) seedFromTopicTree(queryClient, userId, tree)
      }
      return trees
    },
    enabled: enabled && Boolean(contestSubjectId),
    staleTime: STRUCTURAL_STALE_MS,
  })
}

export function useContestTopicTree(topicId: string | null) {
  const { userId, enabled } = useKnowledgeUserId()
  const queryClient = useQueryClient()

  return useQuery({
    queryKey: knowledgeKeys.topicTree(userId ?? 'anonymous', topicId ?? 'none'),
    queryFn: async () => {
      const tree = await knowledgeService.getTopicTree(topicId!, userId)
      if (tree && userId) seedFromTopicTree(queryClient, userId, tree)
      return tree
    },
    enabled: enabled && Boolean(topicId),
    staleTime: STRUCTURAL_STALE_MS,
  })
}

export function useContestSubtopics(topicId: string | null) {
  const { userId, enabled } = useKnowledgeUserId()
  const queryClient = useQueryClient()

  return useQuery({
    queryKey: knowledgeKeys.subtopics(userId ?? 'anonymous', topicId ?? 'none'),
    queryFn: () => knowledgeService.listSubtopics(topicId!, userId),
    initialData: () => {
      if (!userId || !topicId) return undefined
      const tree = queryClient.getQueryData<ContestTopicTree>(
        knowledgeKeys.topicTree(userId, topicId),
      )
      return tree?.subtopics
    },
    initialDataUpdatedAt: () => {
      if (!userId || !topicId) return undefined
      return queryClient.getQueryState(knowledgeKeys.topicTree(userId, topicId))
        ?.dataUpdatedAt
    },
    enabled: enabled && Boolean(topicId),
    staleTime: STRUCTURAL_STALE_MS,
  })
}

export function useContestSubtopic(subtopicId: string | null) {
  const { userId, enabled } = useKnowledgeUserId()
  const queryClient = useQueryClient()

  return useQuery({
    queryKey: knowledgeKeys.subtopic(userId ?? 'anonymous', subtopicId ?? 'none'),
    queryFn: () => knowledgeService.getSubtopic(subtopicId!, userId),
    // Placeholder a partir de árvores já carregadas — evita snapshot paralelo.
    // Não usa initialData da própria key (seria circular / stale permanente).
    placeholderData: () => {
      if (!userId || !subtopicId) return undefined
      const trees = queryClient.getQueriesData<ContestTopicTree>({
        queryKey: [...knowledgeKeys.all, 'topic-tree', userId],
      })
      for (const [, tree] of trees) {
        const found = tree?.subtopics.find((s) => s.id === subtopicId)
        if (found) return found
      }
      return undefined
    },
    enabled: enabled && Boolean(subtopicId),
    staleTime: STRUCTURAL_STALE_MS,
  })
}

export function useContestObjectives(subtopicId: string | null) {
  const { userId, enabled } = useKnowledgeUserId()
  const queryClient = useQueryClient()

  return useQuery({
    queryKey: knowledgeKeys.objectives(userId ?? 'anonymous', subtopicId ?? 'none'),
    queryFn: () => knowledgeService.listObjectives(subtopicId!, userId),
    initialData: () => {
      if (!userId || !subtopicId) return undefined
      const subtopic = queryClient.getQueryData<ContestSubtopic>(
        knowledgeKeys.subtopic(userId, subtopicId),
      )
      return subtopic?.objectives
    },
    initialDataUpdatedAt: () => {
      if (!userId || !subtopicId) return undefined
      return queryClient.getQueryState(knowledgeKeys.subtopic(userId, subtopicId))
        ?.dataUpdatedAt
    },
    enabled: enabled && Boolean(subtopicId),
    staleTime: STRUCTURAL_STALE_MS,
  })
}
