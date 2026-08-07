import {
  getSupabase,
  officialContentMappers,
} from '@/repositories/official-content.mappers'
import type {
  OfficialCommonMistake,
  OfficialJurisprudence,
  OfficialLawReference,
} from '@/types/official-content'

export const lawRepository = {
  async listPublishedBySubtopic(
    officialSubtopicId: string,
  ): Promise<OfficialLawReference[]> {
    const supabase = getSupabase()
    const { data, error } = await supabase
      .from('official_law_references')
      .select('*')
      .eq('official_subtopic_id', officialSubtopicId)
      .eq('status', 'published')
      .order('sort_order', { ascending: true })

    if (error) throw error
    return (data ?? []).map(officialContentMappers.mapLaw)
  },

  async listPublishedJurisprudenceBySubtopic(
    officialSubtopicId: string,
  ): Promise<OfficialJurisprudence[]> {
    const supabase = getSupabase()
    const { data, error } = await supabase
      .from('official_jurisprudence')
      .select('*')
      .eq('official_subtopic_id', officialSubtopicId)
      .eq('status', 'published')
      .order('sort_order', { ascending: true })

    if (error) throw error
    return (data ?? []).map(officialContentMappers.mapJurisprudence)
  },

  async listPublishedMistakesBySubtopic(
    officialSubtopicId: string,
  ): Promise<OfficialCommonMistake[]> {
    const supabase = getSupabase()
    const { data, error } = await supabase
      .from('official_common_mistakes')
      .select('*')
      .eq('official_subtopic_id', officialSubtopicId)
      .eq('status', 'published')
      .order('sort_order', { ascending: true })

    if (error) throw error
    return (data ?? []).map(officialContentMappers.mapMistake)
  },
}
