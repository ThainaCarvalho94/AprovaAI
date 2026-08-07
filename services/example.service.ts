import { exampleRepository } from '@/repositories/example.repository'
import type { OfficialExample } from '@/types/official-content'

export const exampleService = {
  async listBySubtopic(officialSubtopicId: string): Promise<OfficialExample[]> {
    return exampleRepository.listPublishedBySubtopic(officialSubtopicId)
  },
}
