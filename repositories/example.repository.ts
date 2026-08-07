import {
  getSupabase,
  officialContentMappers,
} from '@/repositories/official-content.mappers'
import type { OfficialExample } from '@/types/official-content'

export const exampleRepository = {
  async listPublishedBySubtopic(
    officialSubtopicId: string,
  ): Promise<OfficialExample[]> {
    const supabase = getSupabase()
    const { data, error } = await supabase
      .from('official_examples')
      .select('*')
      .eq('official_subtopic_id', officialSubtopicId)
      .eq('status', 'published')
      .order('sort_order', { ascending: true })

    if (error) throw error
    return (data ?? []).map(officialContentMappers.mapExample)
  },
}
