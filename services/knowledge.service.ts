import { knowledgeRepository } from '@/repositories/knowledge.repository'
import type {
  ContestLearningObjective,
  ContestSubtopic,
  ContestTopicTree,
} from '@/types'

export const knowledgeService = {
  async ensureContestTopics(userContestId: string): Promise<void> {
    return knowledgeRepository.ensureContestTopics(userContestId)
  },

  async listTopicTrees(
    contestSubjectId: string,
    userId?: string,
  ): Promise<ContestTopicTree[]> {
    return knowledgeRepository.listTopicTrees(contestSubjectId, userId)
  },

  async getTopicTree(topicId: string, userId?: string): Promise<ContestTopicTree | null> {
    return knowledgeRepository.getTopicTree(topicId, userId)
  },

  async listSubtopics(topicId: string, userId?: string): Promise<ContestSubtopic[]> {
    return knowledgeRepository.listSubtopics(topicId, userId)
  },

  async getSubtopic(subtopicId: string, userId?: string): Promise<ContestSubtopic | null> {
    return knowledgeRepository.getSubtopic(subtopicId, userId)
  },

  async listObjectives(
    subtopicId: string,
    userId?: string,
  ): Promise<ContestLearningObjective[]> {
    return knowledgeRepository.listObjectives(subtopicId, userId)
  },
}
