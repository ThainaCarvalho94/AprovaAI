import type { ContestSubtopic, ContestTopicTree } from '@/types/knowledge'
import {
  resolveContestSubtopicFromNode,
} from '@/modules/mindmaps/lib/build-topic-mermaid'

/**
 * Navegação pura: resolve clique em nó → contest_subtopic_id.
 * Sem React / sem I/O.
 */
export const mindMapNavigator = {
  resolveNode(
    nodeId: string,
    topicTree: ContestTopicTree,
    nodeLinks: Record<string, string>,
    nodeContestIds?: Record<string, string>,
  ): ContestSubtopic | null {
    if (nodeId === 'root') return null
    return resolveContestSubtopicFromNode(
      nodeId,
      topicTree,
      nodeLinks,
      nodeContestIds,
    )
  },

  findByOfficialSubtopicId(
    topicTree: ContestTopicTree,
    officialSubtopicId: string,
  ): ContestSubtopic | null {
    return (
      topicTree.subtopics.find(
        (s) => s.officialSubtopicId === officialSubtopicId,
      ) ?? null
    )
  },

  findByLabel(
    topicTree: ContestTopicTree,
    label: string,
  ): ContestSubtopic | null {
    const n = label.trim().toLowerCase()
    return (
      topicTree.subtopics.find((s) => s.name.trim().toLowerCase() === n) ?? null
    )
  },
}
