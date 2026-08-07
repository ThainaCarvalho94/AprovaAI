import type { ContestSubtopic, ContestTopicTree } from '@/types/knowledge'

/** Sanitiza id Mermaid (sem espaços/acentos especiais). */
export function mermaidNodeId(index: number): string {
  return `n${index}`
}

/**
 * Gera flowchart Mermaid a partir da árvore oficial do Assunto.
 * Cada subassunto vira um nó clicável; node_links usa official_subtopic_id.
 */
export function buildMermaidFromTopicTree(topicTree: ContestTopicTree): {
  mermaid: string
  nodeLinks: Record<string, string>
  nodeContestIds: Record<string, string>
} {
  const nodeLinks: Record<string, string> = {}
  const nodeContestIds: Record<string, string> = {}
  const lines: string[] = ['flowchart TD']

  const rootId = 'root'
  const rootLabel = escapeMermaidLabel(topicTree.name)
  lines.push(`  ${rootId}["${rootLabel}"]`)

  const subs = [...topicTree.subtopics].sort((a, b) => a.sortOrder - b.sortOrder)

  subs.forEach((sub, index) => {
    const id = mermaidNodeId(index)
    const label = escapeMermaidLabel(sub.name)
    lines.push(`  ${id}["${label}"]`)
    lines.push(`  ${rootId} --> ${id}`)
    if (sub.officialSubtopicId) {
      nodeLinks[id] = sub.officialSubtopicId
    }
    nodeContestIds[id] = sub.id
  })

  return {
    mermaid: lines.join('\n'),
    nodeLinks,
    nodeContestIds,
  }
}

function escapeMermaidLabel(text: string): string {
  return text.replace(/"/g, "'").replace(/\n/g, ' ').trim()
}

/** Resolve contest_subtopic pelo nó Mermaid. */
export function resolveContestSubtopicFromNode(
  nodeId: string,
  topicTree: ContestTopicTree,
  nodeLinks: Record<string, string>,
  nodeContestIds?: Record<string, string>,
): ContestSubtopic | null {
  if (nodeContestIds?.[nodeId]) {
    return topicTree.subtopics.find((s) => s.id === nodeContestIds[nodeId]) ?? null
  }

  const officialId = nodeLinks[nodeId]
  if (officialId) {
    const byOfficial = topicTree.subtopics.find(
      (s) => s.officialSubtopicId === officialId,
    )
    if (byOfficial) return byOfficial
  }

  // Fallback: match por índice n0, n1...
  const match = /^n(\d+)$/.exec(nodeId)
  if (match) {
    const sorted = [...topicTree.subtopics].sort((a, b) => a.sortOrder - b.sortOrder)
    return sorted[Number(match[1])] ?? null
  }

  // Fallback: match por label normalizado
  const normalized = nodeId.toLowerCase().replace(/_/g, ' ')
  return (
    topicTree.subtopics.find(
      (s) => s.name.toLowerCase() === normalized,
    ) ?? null
  )
}
