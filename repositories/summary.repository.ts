import {
  getSupabase,
  officialContentMappers,
} from '@/repositories/official-content.mappers'
import type { OfficialSummary } from '@/types/official-content'

export const summaryRepository = {
  async getPublishedBySubtopic(
    officialSubtopicId: string,
  ): Promise<OfficialSummary | null> {
    const supabase = getSupabase()
    const { data, error } = await supabase
      .from('official_summaries')
      .select('*')
      .eq('official_subtopic_id', officialSubtopicId)
      .eq('status', 'published')
      .order('version', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (error) throw error
    if (!data) return null
    return officialContentMappers.mapSummary(data)
  },
}
