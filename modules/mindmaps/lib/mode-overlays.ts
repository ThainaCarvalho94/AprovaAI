import type {
  MindMapNodeOverlay,
  MindMapViewMode,
} from '@/types/mindmap'

/**
 * LE-08 — Aplica classDefs Mermaid (apresentação pura).
 * Overlays / heurísticas vêm do Learning Engine (buildMindMapContext).
 */
export function applyMermaidStyles(
  mermaidSource: string,
  overlays: MindMapNodeOverlay[],
  mode: MindMapViewMode,
): string {
  const lines = [mermaidSource.trimEnd()]

  lines.push('')
  lines.push('  classDef notStarted fill:#f4f4f5,stroke:#a1a1aa,color:#3f3f46')
  lines.push('  classDef inProgress fill:#fef9c3,stroke:#ca8a04,color:#713f12')
  lines.push('  classDef completed fill:#dcfce7,stroke:#16a34a,color:#14532d')
  lines.push('  classDef reviewPending fill:#fee2e2,stroke:#dc2626,color:#7f1d1d')
  lines.push('  classDef highMastery fill:#dcfce7,stroke:#16a34a,color:#14532d')
  lines.push('  classDef midMastery fill:#fef9c3,stroke:#ca8a04,color:#713f12')
  lines.push('  classDef lowMastery fill:#fee2e2,stroke:#dc2626,color:#7f1d1d')
  lines.push('  classDef highlight fill:#e0e7ff,stroke:#4f46e5,color:#1e1b4b,stroke-width:3px')
  lines.push('  classDef mission fill:#fce7f3,stroke:#db2777,color:#831843,stroke-width:3px')
  lines.push('  classDef hiddenNode fill:#fafafa,stroke:#e5e5e5,color:#d4d4d4')

  for (const o of overlays) {
    if (o.hidden) {
      lines.push(`  class ${o.nodeId} hiddenNode`)
      continue
    }

    if (mode === 'desempenho') {
      const cls =
        o.desempenhoBand === 'high'
          ? 'highMastery'
          : o.desempenhoBand === 'medium'
            ? 'midMastery'
            : 'lowMastery'
      lines.push(`  class ${o.nodeId} ${cls}`)
    } else if (mode === 'mission' && o.isMissionTarget) {
      lines.push(`  class ${o.nodeId} mission`)
    } else if ((mode === 'path' || mode === 'progress') && o.highlight) {
      lines.push(`  class ${o.nodeId} highlight`)
    } else {
      const cls =
        o.visualStatus === 'completed'
          ? 'completed'
          : o.visualStatus === 'in_progress'
            ? 'inProgress'
            : o.visualStatus === 'review_pending'
              ? 'reviewPending'
              : 'notStarted'
      lines.push(`  class ${o.nodeId} ${cls}`)
    }
  }

  return lines.join('\n')
}
