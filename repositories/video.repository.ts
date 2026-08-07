import {
  getSupabase,
  officialContentMappers,
} from '@/repositories/official-content.mappers'
import type { OfficialVideo } from '@/types/official-content'

export const videoRepository = {
  async listPublishedBySubtopic(
    officialSubtopicId: string,
  ): Promise<OfficialVideo[]> {
    const supabase = getSupabase()
    const { data, error } = await supabase
      .from('official_videos')
      .select('*')
      .eq('official_subtopic_id', officialSubtopicId)
      .eq('status', 'published')
      .order('sort_order', { ascending: true })

    if (error) throw error
    return (data ?? []).map(officialContentMappers.mapVideo)
  },
}
