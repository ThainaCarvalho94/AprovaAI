import {
  flashcardsKeys,
  knowledgeKeys,
  learningEngineKeys,
  officialContentKeys,
  questionsKeys,
  studyKeys,
  subjectsKeys,
} from '@/lib/react-query/query-keys'
import { contestsKeys } from '@/lib/react-query/contest-keys'
import { learningEngineService } from '@/learning_engine'
import { invalidateSubjectsEnsureCache } from '@/repositories/subjects.repository'
import type { QueryClient } from '@tanstack/react-query'

/** Invalida caches dependentes do concurso ativo (troca/ativação). */
export async function invalidateContestScopedQueries(queryClient: QueryClient) {
  learningEngineService.invalidateSnapshotCache()
  invalidateSubjectsEnsureCache()
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: contestsKeys.all }),
    queryClient.invalidateQueries({ queryKey: subjectsKeys.all }),
    queryClient.invalidateQueries({ queryKey: knowledgeKeys.all }),
    queryClient.invalidateQueries({ queryKey: studyKeys.all }),
    queryClient.invalidateQueries({ queryKey: questionsKeys.all }),
    queryClient.invalidateQueries({ queryKey: flashcardsKeys.all }),
    queryClient.invalidateQueries({ queryKey: learningEngineKeys.all }),
    queryClient.invalidateQueries({ queryKey: officialContentKeys.all }),
  ])
}
