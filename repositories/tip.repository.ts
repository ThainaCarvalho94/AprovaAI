import {
  getSupabase,
  officialContentMappers,
} from '@/repositories/official-content.mappers'
import type { OfficialTip } from '@/types/official-content'

export const tipRepository = {
  async listPublishedBySubtopic(
    officialSubtopicId: string,
  ): Promise<OfficialTip[]> {
    const supabase = getSupabase()
    const { data, error } = await supabase
      .from('official_tips')
      .select('*')
      .eq('official_subtopic_id', officialSubtopicId)
      .eq('status', 'published')
      .order('sort_order', { ascending: true })

    if (error) throw error
    return (data ?? []).map(officialContentMappers.mapTip)
  },
}
