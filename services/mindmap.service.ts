import { mindMapRepository } from '@/repositories/mindmap.repository'
import {
  buildMermaidFromTopicTree,
} from '@/modules/mindmaps/lib/build-topic-mermaid'
import { applyMermaidStyles } from '@/modules/mindmaps/lib/mode-overlays'
import {
  prepareGenerateMermaid,
  preparePersonalizedMap,
  prepareReviewMap,
  prepareSummaryMap,
  prepareUpdateMap,
} from '@/modules/mindmaps/lib/ai-mindmap-ready'
import type { ContestTopicTree } from '@/types/knowledge'
import type { OfficialMindMap } from '@/types/official-content'
import type {
  MindMapCoachMatter,
  MindMapNodeOverlay,
  MindMapViewMode,
  PrepareMindMapAiDraft,
  ResolvedTopicMindMap,
} from '@/types/mindmap'
import type { ContestMatter } from '@/types/subject'

function syntheticMap(
  topicTree: ContestTopicTree,
  mermaid: string,
  nodeLinks: Record<string, string>,
): OfficialMindMap {
  const now = new Date().toISOString()
  return {
    id: `generated-${topicTree.id}`,
    officialSubtopicId: null,
    officialTopicId: topicTree.officialTopicId,
    title: `Mapa — ${topicTree.name}`,
    type: 'mermaid',
    content: mermaid,
    imageUrl: null,
    nodeLinks,
    sortOrder: 0,
    version: 1,
    status: 'published',
    createdAt: now,
    updatedAt: now,
  }
}

export const mindMapService = {
  async listBySubtopic(officialSubtopicId: string): Promise<OfficialMindMap[]> {
    return mindMapRepository.listPublishedBySubtopic(officialSubtopicId)
  },

  async listByTopic(officialTopicId: string): Promise<OfficialMindMap[]> {
    return mindMapRepository.listPublishedByTopic(officialTopicId)
  },

  /**
   * Resolve o mapa do Assunto: publicado (topic-level mermaid) ou gerado da árvore.
   * LE-08 — overlays/pathLabels vêm do MindMapContext (Learning Engine).
   * Sem heurísticas de path / mastery / focus neste service.
   */
  async resolveTopicMindMap(
    topicTree: ContestTopicTree,
    opts: {
      mode?: MindMapViewMode
      overlays: MindMapNodeOverlay[]
      pathLabels?: string[]
    },
  ): Promise<ResolvedTopicMindMap> {
    const mode = opts.mode ?? 'progress'
    const overlays = opts.overlays
    const pathLabels =
      opts.pathLabels ??
      overlays
        .filter((o) => o.pathOrder != null)
        .sort((a, b) => (a.pathOrder ?? 0) - (b.pathOrder ?? 0))
        .map((o) => o.label)

    let published: OfficialMindMap | null = null
    if (topicTree.officialTopicId) {
      const maps = await mindMapRepository.listPublishedByTopic(
        topicTree.officialTopicId,
      )
      published =
        maps.find((m) => m.type === 'mermaid' && m.content) ??
        maps[0] ??
        null
    }

    if (published?.type === 'mermaid' && published.content) {
      const styled = applyMermaidStyles(published.content, overlays, mode)
      return {
        source: 'published',
        map: { ...published, content: styled },
        overlays,
        pathLabels,
      }
    }

    const generated = buildMermaidFromTopicTree(topicTree)
    const styled = applyMermaidStyles(generated.mermaid, overlays, mode)
    const map = syntheticMap(topicTree, styled, generated.nodeLinks)

    return {
      source: 'generated',
      map,
      overlays,
      pathLabels,
    }
  },

  buildCoachMatters(matters: ContestMatter[]): MindMapCoachMatter[] {
    return [...matters]
      .filter((m) => m.isEnabled)
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((m) => ({
        id: m.id,
        name: m.name,
        progressPercent: m.progressPercent,
      }))
  },

  // --- Preparação IA (sem OpenAI) ---

  prepareGenerateMermaid(input: {
    topicId: string
    topicName: string
    officialTopicId: string | null
    subtopicNames: string[]
  }): PrepareMindMapAiDraft {
    return prepareGenerateMermaid(input)
  },

  prepareUpdateMap(input: {
    topicId: string
    topicName: string
    officialTopicId: string | null
    currentMermaid: string
  }): PrepareMindMapAiDraft {
    return prepareUpdateMap(input)
  },

  prepareReviewMap(input: {
    topicId: string
    topicName: string
    officialTopicId: string | null
    pendingLabels: string[]
  }): PrepareMindMapAiDraft {
    return prepareReviewMap(input)
  },

  preparePersonalizedMap(input: {
    topicId: string
    topicName: string
    officialTopicId: string | null
    weakLabels: string[]
    strongLabels: string[]
  }): PrepareMindMapAiDraft {
    return preparePersonalizedMap(input)
  },

  prepareSummaryMap(input: {
    topicId: string
    topicName: string
    officialTopicId: string | null
  }): PrepareMindMapAiDraft {
    return prepareSummaryMap(input)
  },
}
