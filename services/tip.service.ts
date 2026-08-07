import { tipRepository } from '@/repositories/tip.repository'
import type { OfficialTip } from '@/types/official-content'

export const tipService = {
  async listBySubtopic(officialSubtopicId: string): Promise<OfficialTip[]> {
    return tipRepository.listPublishedBySubtopic(officialSubtopicId)
  },
}
