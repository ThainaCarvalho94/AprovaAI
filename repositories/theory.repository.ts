import {
  getSupabase,
  officialContentMappers,
} from '@/repositories/official-content.mappers'
import type { OfficialTheory } from '@/types/official-content'

export const theoryRepository = {
  async getPublishedBySubtopic(
    officialSubtopicId: string,
  ): Promise<OfficialTheory | null> {
    const supabase = getSupabase()
    const { data, error } = await supabase
      .from('official_theories')
      .select('*')
      .eq('official_subtopic_id', officialSubtopicId)
      .eq('status', 'published')
      .order('version', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (error) throw error
    if (!data) return null
    return officialContentMappers.mapTheory(data)
  },
}
