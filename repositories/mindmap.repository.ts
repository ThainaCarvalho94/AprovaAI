import {
  getSupabase,
  officialContentMappers,
} from '@/repositories/official-content.mappers'
import type { OfficialMindMap } from '@/types/official-content'

export const mindMapRepository = {
  async listPublishedBySubtopic(
    officialSubtopicId: string,
  ): Promise<OfficialMindMap[]> {
    const supabase = getSupabase()
    const { data, error } = await supabase
      .from('official_mindmaps')
      .select('*')
      .eq('official_subtopic_id', officialSubtopicId)
      .eq('status', 'published')
      .order('sort_order', { ascending: true })

    if (error) throw error
    return (data ?? []).map(officialContentMappers.mapMindMap)
  },

  async listPublishedByTopic(
    officialTopicId: string,
  ): Promise<OfficialMindMap[]> {
    const supabase = getSupabase()
    const { data, error } = await supabase
      .from('official_mindmaps')
      .select('*')
      .eq('official_topic_id', officialTopicId)
      .eq('status', 'published')
      .order('sort_order', { ascending: true })

    if (error) throw error
    return (data ?? []).map(officialContentMappers.mapMindMap)
  },

  async getById(id: string): Promise<OfficialMindMap | null> {
    const supabase = getSupabase()
    const { data, error } = await supabase
      .from('official_mindmaps')
      .select('*')
      .eq('id', id)
      .maybeSingle()

    if (error) throw error
    return data ? officialContentMappers.mapMindMap(data) : null
  },
}
