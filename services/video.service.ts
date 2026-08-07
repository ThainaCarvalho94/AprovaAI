import { videoRepository } from '@/repositories/video.repository'
import type { OfficialVideo } from '@/types/official-content'

export const videoService = {
  async listBySubtopic(officialSubtopicId: string): Promise<OfficialVideo[]> {
    return videoRepository.listPublishedBySubtopic(officialSubtopicId)
  },
}
