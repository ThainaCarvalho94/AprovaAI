import { createClient } from '@/lib/supabase/client'
import type {
  OfficialCommonMistake,
  OfficialContentStatus,
  OfficialExample,
  OfficialJurisprudence,
  OfficialLawReference,
  OfficialLearningObjective,
  MindMapType,
  OfficialMindMap,
  OfficialSummary,
  OfficialTip,
  OfficialTheory,
  OfficialVideo,
} from '@/types/official-content'
import { toDifficulty } from '@/lib/subjects/mappers'

type ContentRowBase = {
  id: string
  official_subtopic_id: string
  version: number
  status: OfficialContentStatus
  created_at: string
  updated_at: string
}

function toMindMapType(value: string | null | undefined): MindMapType {
  if (
    value === 'mermaid' ||
    value === 'pdf' ||
    value === 'svg' ||
    value === 'ai_pending'
  ) {
    return value
  }
  return 'image'
}

function mapMeta(row: ContentRowBase) {
  return {
    version: row.version,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

/** Repositório compartilhado de mappers / filtros publicados. */
export const officialContentMappers = {
  mapTheory(
    row: ContentRowBase & {
      title: string
      markdown_content: string
      estimated_reading_minutes: number | null
      difficulty: string
    },
  ): OfficialTheory {
    return {
      id: row.id,
      officialSubtopicId: row.official_subtopic_id,
      title: row.title,
      markdownContent: row.markdown_content,
      estimatedReadingMinutes: row.estimated_reading_minutes,
      difficulty: toDifficulty(row.difficulty),
      ...mapMeta(row),
    }
  },

  mapExample(
    row: ContentRowBase & {
      title: string
      markdown_content: string
      sort_order: number
    },
  ): OfficialExample {
    return {
      id: row.id,
      officialSubtopicId: row.official_subtopic_id,
      title: row.title,
      markdownContent: row.markdown_content,
      sortOrder: row.sort_order,
      ...mapMeta(row),
    }
  },

  mapTip(
    row: ContentRowBase & {
      title: string
      markdown_content: string
      sort_order: number
    },
  ): OfficialTip {
    return {
      id: row.id,
      officialSubtopicId: row.official_subtopic_id,
      title: row.title,
      markdownContent: row.markdown_content,
      sortOrder: row.sort_order,
      ...mapMeta(row),
    }
  },

  mapMistake(
    row: ContentRowBase & {
      title: string
      markdown_content: string
      sort_order: number
    },
  ): OfficialCommonMistake {
    return {
      id: row.id,
      officialSubtopicId: row.official_subtopic_id,
      title: row.title,
      markdownContent: row.markdown_content,
      sortOrder: row.sort_order,
      ...mapMeta(row),
    }
  },

  mapLaw(
    row: ContentRowBase & {
      law_name: string
      article: string | null
      markdown_content: string
      url: string | null
      sort_order: number
    },
  ): OfficialLawReference {
    return {
      id: row.id,
      officialSubtopicId: row.official_subtopic_id,
      lawName: row.law_name,
      article: row.article,
      markdownContent: row.markdown_content,
      url: row.url,
      sortOrder: row.sort_order,
      ...mapMeta(row),
    }
  },

  mapJurisprudence(
    row: ContentRowBase & {
      court: string
      summary: string
      process_number: string | null
      url: string | null
      sort_order: number
    },
  ): OfficialJurisprudence {
    return {
      id: row.id,
      officialSubtopicId: row.official_subtopic_id,
      court: row.court,
      summary: row.summary,
      processNumber: row.process_number,
      url: row.url,
      sortOrder: row.sort_order,
      ...mapMeta(row),
    }
  },

  mapVideo(
    row: ContentRowBase & {
      title: string
      provider: string
      url: string
      duration_minutes: number | null
      sort_order: number
    },
  ): OfficialVideo {
    return {
      id: row.id,
      officialSubtopicId: row.official_subtopic_id,
      title: row.title,
      provider: row.provider,
      url: row.url,
      durationMinutes: row.duration_minutes,
      sortOrder: row.sort_order,
      ...mapMeta(row),
    }
  },

  mapMindMap(
    row: {
      id: string
      official_subtopic_id: string | null
      official_topic_id?: string | null
      title: string
      type?: string | null
      content?: string | null
      image_url: string | null
      node_links?: Record<string, string> | null
      sort_order: number
      version: number
      status: OfficialContentStatus
      created_at: string
      updated_at: string
    },
  ): OfficialMindMap {
    const type = toMindMapType(row.type)
    const nodeLinks =
      row.node_links && typeof row.node_links === 'object' ? row.node_links : {}
    return {
      id: row.id,
      officialSubtopicId: row.official_subtopic_id,
      officialTopicId: row.official_topic_id ?? null,
      title: row.title,
      type,
      content: row.content ?? (type === 'image' ? row.image_url : null),
      imageUrl: row.image_url,
      nodeLinks,
      sortOrder: row.sort_order,
      version: row.version,
      status: row.status,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }
  },

  mapSummary(
    row: ContentRowBase & { markdown_content: string },
  ): OfficialSummary {
    return {
      id: row.id,
      officialSubtopicId: row.official_subtopic_id,
      markdownContent: row.markdown_content,
      ...mapMeta(row),
    }
  },

  mapObjective(row: {
    id: string
    official_subtopic_id: string
    code: string | null
    title: string
    description: string | null
    bloom_level: number | null
    sort_order: number
  }): OfficialLearningObjective {
    return {
      id: row.id,
      officialSubtopicId: row.official_subtopic_id,
      code: row.code,
      title: row.title,
      description: row.description,
      bloomLevel: row.bloom_level,
      sortOrder: row.sort_order,
    }
  },
}

export function getSupabase() {
  return createClient()
}
