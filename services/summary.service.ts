import { summaryRepository } from '@/repositories/summary.repository'
import type { OfficialSummary } from '@/types/official-content'

export const summaryService = {
  async getBySubtopic(officialSubtopicId: string): Promise<OfficialSummary | null> {
    return summaryRepository.getPublishedBySubtopic(officialSubtopicId)
  },
}
