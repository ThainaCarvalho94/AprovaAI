import type { ContestTopicTree } from '@/types/knowledge'
import type { ContestMatter } from '@/types/subject'
import type { OfficialMindMap } from '@/types/official-content'
import type {
  DailyMission,
  NextStudy,
} from '@/learning_engine'

/** Modos de visualização do mapa interativo. */
export type MindMapViewMode =
  | 'progress'
  | 'review'
  | 'path'
  | 'concurso'
  | 'desempenho'
  | 'mission'
  | 'coach'

export type MindMapNodeVisualStatus =
  | 'not_started'
  | 'in_progress'
  | 'completed'
  | 'review_pending'

export type MindMapNodeOverlay = {
  /** ID estável do nó Mermaid (ex.: n0, n1). */
  nodeId: string
  contestSubtopicId: string
  officialSubtopicId: string | null
  label: string
  visualStatus: MindMapNodeVisualStatus
  masteryPercent: number
  /** 1–5 estrelas de cobrança no edital. */
  examStars: 1 | 2 | 3 | 4 | 5
  hidden: boolean
  highlight: boolean
  pathOrder: number | null
  isCurrent: boolean
  isMissionTarget: boolean
  desempenhoBand: 'high' | 'medium' | 'low'
}

export type ResolvedTopicMindMap = {
  source: 'published' | 'generated'
  map: OfficialMindMap
  overlays: MindMapNodeOverlay[]
  pathLabels: string[]
}

export type MindMapCoachMatter = {
  id: string
  name: string
  progressPercent: number
}

export type MindMapModeContext = {
  mode: MindMapViewMode
  topicTree: ContestTopicTree
  /**
   * @deprecated LE-08 — prefer MindMapContext.visualMetadata.overlays
   * (Learning Engine). Mantido para tipagem legada.
   */
  reviewPendingSubtopicIds?: string[]
  /** @deprecated LE-08 — prefer MindMapContext.highlightedPath */
  pathSubtopicIds?: string[]
  /** @deprecated LE-08 — prefer MindMapContext.currentSubtopic */
  currentSubtopicId?: string | null
  mission?: DailyMission | null
  nextStudy?: NextStudy | null
  matters?: ContestMatter[]
  /** LE-08 — overlays pré-computados pelo Learning Engine. */
  overlays?: MindMapNodeOverlay[]
}

export type PrepareMindMapAiDraft = {
  kind:
    | 'generate_mermaid'
    | 'update_map'
    | 'review_map'
    | 'personalized_map'
    | 'summary_map'
  topicId: string
  topicName: string
  officialTopicId: string | null
  suggestedType: 'mermaid' | 'ai_pending'
  promptHints: string[]
  status: 'draft'
}
