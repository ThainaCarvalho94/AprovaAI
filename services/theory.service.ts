import { theoryRepository } from '@/repositories/theory.repository'
import type { OfficialTheory } from '@/types/official-content'

export const theoryService = {
  async getBySubtopic(officialSubtopicId: string): Promise<OfficialTheory | null> {
    return theoryRepository.getPublishedBySubtopic(officialSubtopicId)
  },
}
