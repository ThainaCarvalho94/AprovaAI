'use client'

import type { QueryClient } from '@tanstack/react-query'
import {
  STRUCTURAL_STALE_MS,
  knowledgeKeys,
  learningEngineKeys,
  officialContentKeys,
  subjectsKeys,
} from '@/lib/react-query'
import { LEARNING_ENGINE_STALE_MS } from '@/lib/react-query/cache-policy'
import { learningEngineService } from '@/learning_engine'
import { contentService } from '@/services/content.service'
import { knowledgeService } from '@/services/knowledge.service'
import { mattersService } from '@/services/matters.service'
import type { ContestMatter, ContestTopic } from '@/types'
import type { ContestTopicTree } from '@/types/knowledge'
import { topicFromTree } from '@/modules/subjects/lib/topic-from-tree'

function seedFromTopicTree(
  queryClient: QueryClient,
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

/** Ao abrir Matéria: garante topics + pré-carrega árvores dos primeiros assuntos. */
export async function prefetchMatterTopics(
  queryClient: QueryClient,
  userId: string,
  contestSubjectId: string,
  options?: { topicLimit?: number; topics?: ContestTopic[] },
) {
  const limit = options?.topicLimit ?? 3

  await queryClient.prefetchQuery({
    queryKey: subjectsKeys.topics(userId, contestSubjectId),
    queryFn: async () => {
      const matter = await mattersService.getMatter(contestSubjectId, userId)
      if (matter) {
        queryClient.setQueryData(subjectsKeys.topics(userId, matter.id), {
          matter,
          topics: matter.topics,
        })
        for (const topic of matter.topics) {
          queryClient.setQueryData(subjectsKeys.topic(userId, topic.id), topic)
        }
      }
      return { matter, topics: matter?.topics ?? [] }
    },
    staleTime: STRUCTURAL_STALE_MS,
  })

  const topics =
    options?.topics ??
    queryClient.getQueryData<{ matter: ContestMatter | null; topics: ContestTopic[] }>(
      subjectsKeys.topics(userId, contestSubjectId),
    )?.topics ??
    []

  await Promise.all(
    topics.slice(0, limit).map((topic) =>
      prefetchTopicKnowledge(queryClient, userId, topic.id),
    ),
  )
}

/** Ao abrir Topic: pré-carrega árvore (subassuntos + objetivos). */
export async function prefetchTopicKnowledge(
  queryClient: QueryClient,
  userId: string,
  topicId: string,
) {
  await queryClient.prefetchQuery({
    queryKey: knowledgeKeys.topicTree(userId, topicId),
    queryFn: async () => {
      const tree = await knowledgeService.getTopicTree(topicId, userId)
      if (tree) seedFromTopicTree(queryClient, userId, tree)
      return tree
    },
    staleTime: STRUCTURAL_STALE_MS,
  })
}

/** Ao abrir Subtopic: pré-carrega conteúdo oficial. */
export async function prefetchSubtopicContent(
  queryClient: QueryClient,
  officialSubtopicId: string,
) {
  await queryClient.prefetchQuery({
    queryKey: officialContentKeys.content(officialSubtopicId),
    queryFn: () => contentService.getBundle(officialSubtopicId),
    staleTime: STRUCTURAL_STALE_MS,
  })
}

/**
 * LE-12 / PR-S2-02 — Prefetch de sessão ativa + Mentor Slice.
 * Usa exclusivamente a API pública do Learning Engine (elimina BP-04).
 */
export async function prefetchStudySession(
  queryClient: QueryClient,
  userId: string,
  contestId: string,
  scope: { contestSubtopicId?: string | null; contestTopicId?: string | null },
) {
  const scopeId = scope.contestSubtopicId || scope.contestTopicId || 'none'

  await Promise.all([
    queryClient.prefetchQuery({
      queryKey: learningEngineKeys.activeSession(userId, contestId, scopeId),
      queryFn: () =>
        learningEngineService.getActiveSession(
          {
            userContestId: contestId,
            contestSubtopicId: scope.contestSubtopicId,
            contestTopicId: scope.contestTopicId,
          },
          userId,
        ),
      staleTime: STRUCTURAL_STALE_MS,
    }),
    queryClient.prefetchQuery({
      queryKey: learningEngineKeys.mentorSlice(userId, contestId),
      queryFn: () => learningEngineService.getMentorSlice(contestId, userId),
      staleTime: LEARNING_ENGINE_STALE_MS,
    }),
  ])
}
