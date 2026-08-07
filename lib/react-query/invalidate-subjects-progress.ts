import { knowledgeKeys, learningEngineKeys, subjectsKeys } from '@/lib/react-query/query-keys'
import { invalidateSubjectsEnsureCache } from '@/repositories/subjects.repository'
import type { QueryClient } from '@tanstack/react-query'

/**
 * Invalida progresso Contest (matérias/conhecimento) do usuário/concurso ativos,
 * sem varrer caches de outros domínios.
 */
export async function invalidateSubjectsProgress(
  queryClient: QueryClient,
  userId: string,
  contestId: string,
  scope?: {
    contestSubjectId?: string | null
    topicId?: string | null
    subtopicId?: string | null
  },
) {
  // Limpa coalesce de listMatters/ensure para o próximo fetch refletir progresso.
  invalidateSubjectsEnsureCache(contestId, scope?.contestSubjectId)

  const tasks: Promise<unknown>[] = [
    queryClient.invalidateQueries({
      queryKey: subjectsKeys.matters(userId, contestId),
    }),
    queryClient.invalidateQueries({
      queryKey: learningEngineKeys.mentorSlice(userId, contestId),
    }),
  ]

  if (scope?.contestSubjectId) {
    tasks.push(
      queryClient.invalidateQueries({
        queryKey: subjectsKeys.topics(userId, scope.contestSubjectId),
      }),
      queryClient.invalidateQueries({
        queryKey: knowledgeKeys.topicTrees(userId, scope.contestSubjectId),
      }),
    )
  } else {
    tasks.push(
      queryClient.invalidateQueries({
        predicate: (query) =>
          query.queryKey[0] === 'subjects' &&
          query.queryKey[1] === 'topics' &&
          query.queryKey[2] === userId,
      }),
      queryClient.invalidateQueries({
        predicate: (query) =>
          query.queryKey[0] === 'knowledge' &&
          query.queryKey[1] === 'topic-trees' &&
          query.queryKey[2] === userId,
      }),
    )
  }

  if (scope?.topicId) {
    tasks.push(
      queryClient.invalidateQueries({
        queryKey: subjectsKeys.topic(userId, scope.topicId),
      }),
      queryClient.invalidateQueries({
        queryKey: knowledgeKeys.topicTree(userId, scope.topicId),
      }),
      queryClient.invalidateQueries({
        queryKey: knowledgeKeys.subtopics(userId, scope.topicId),
      }),
    )
  } else {
    tasks.push(
      queryClient.invalidateQueries({
        predicate: (query) =>
          query.queryKey[0] === 'subjects' &&
          query.queryKey[1] === 'topic' &&
          query.queryKey[2] === userId,
      }),
      queryClient.invalidateQueries({
        predicate: (query) =>
          query.queryKey[0] === 'knowledge' &&
          (query.queryKey[1] === 'topic-tree' || query.queryKey[1] === 'subtopics') &&
          query.queryKey[2] === userId,
      }),
    )
  }

  if (scope?.subtopicId) {
    tasks.push(
      queryClient.invalidateQueries({
        queryKey: knowledgeKeys.subtopic(userId, scope.subtopicId),
      }),
      queryClient.invalidateQueries({
        queryKey: knowledgeKeys.objectives(userId, scope.subtopicId),
      }),
    )
  } else {
    tasks.push(
      queryClient.invalidateQueries({
        predicate: (query) =>
          query.queryKey[0] === 'knowledge' &&
          (query.queryKey[1] === 'subtopic' || query.queryKey[1] === 'objectives') &&
          query.queryKey[2] === userId,
      }),
    )
  }

  await Promise.all(tasks)
}
