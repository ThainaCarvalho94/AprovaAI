import { lawRepository } from '@/repositories/law.repository'
import type {
  OfficialCommonMistake,
  OfficialJurisprudence,
  OfficialLawReference,
} from '@/types/official-content'

export const lawService = {
  async listBySubtopic(officialSubtopicId: string): Promise<OfficialLawReference[]> {
    return lawRepository.listPublishedBySubtopic(officialSubtopicId)
  },

  async listJurisprudenceBySubtopic(
    officialSubtopicId: string,
  ): Promise<OfficialJurisprudence[]> {
    return lawRepository.listPublishedJurisprudenceBySubtopic(officialSubtopicId)
  },

  async listMistakesBySubtopic(
    officialSubtopicId: string,
  ): Promise<OfficialCommonMistake[]> {
    return lawRepository.listPublishedMistakesBySubtopic(officialSubtopicId)
  },
}
