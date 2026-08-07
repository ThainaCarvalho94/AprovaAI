/**
 * LE-12 / PR-S2-06 — Port interno de Knowledge (Contest tree / subtopics).
 *
 * Único caminho do Learning Engine para knowledgeRepository / knowledgeService.
 * Applications NÃO importam este módulo (ESLint LE-11: internal/).
 */
import { knowledgeRepository } from '@/repositories/knowledge.repository'
import { knowledgeService } from '@/services/knowledge.service'
import type { ContestSubtopic, ContestTopicTree } from '@/types'

export const knowledgePort = {
  listSubtopics(
    topicId: string,
    userId?: string,
  ): Promise<ContestSubtopic[]> {
    return knowledgeRepository.listSubtopics(topicId, userId)
  },

  listSubtopicsByTopicIds(
    topicIds: string[],
    userId?: string,
  ): Promise<Record<string, ContestSubtopic[]>> {
    return knowledgeRepository.listSubtopicsByTopicIds(topicIds, userId)
  },

  /** Árvore estrutural do assunto (Mind Map Context). */
  getTopicTree(
    topicId: string,
    userId?: string,
  ): Promise<ContestTopicTree | null> {
    return knowledgeService.getTopicTree(topicId, userId)
  },
}
