import {
  getSupabase,
  officialContentMappers,
} from '@/repositories/official-content.mappers'
import type { OfficialLearningObjective } from '@/types/official-content'

export const objectiveRepository = {
  async listActiveBySubtopic(
    officialSubtopicId: string,
  ): Promise<OfficialLearningObjective[]> {
    const supabase = getSupabase()
    const { data, error } = await supabase
      .from('learning_objectives')
      .select(
        'id, official_subtopic_id, code, title, description, bloom_level, sort_order',
      )
      .eq('official_subtopic_id', officialSubtopicId)
      .eq('is_active', true)
      .order('sort_order', { ascending: true })

    if (error) throw error
    return (data ?? []).map(officialContentMappers.mapObjective)
  },
}
