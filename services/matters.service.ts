import { subjectsRepository } from '@/repositories/subjects.repository'
import type { ContestMatter, ContestTopic } from '@/types'

/**
 * Fachada do módulo Matérias sobre o modelo Contest.
 * Fluxo oficial: subjectsRepository → mattersService → hooks (useContestMatters, …).
 */
export const mattersService = {
  async listByContest(userContestId: string, userId?: string): Promise<ContestMatter[]> {
    return subjectsRepository.listMatters(userContestId, userId)
  },

  async getMatter(contestSubjectId: string, userId?: string): Promise<ContestMatter | null> {
    return subjectsRepository.getMatter(contestSubjectId, userId)
  },

  async listTopics(contestSubjectId: string, userId?: string): Promise<ContestTopic[]> {
    return subjectsRepository.listTopics(contestSubjectId, userId)
  },

  async getTopic(topicId: string, userId?: string): Promise<ContestTopic | null> {
    return subjectsRepository.getTopic(topicId, userId)
  },

  async ensureTopics(userContestId: string): Promise<void> {
    return subjectsRepository.ensureContestTopics(userContestId)
  },
}
