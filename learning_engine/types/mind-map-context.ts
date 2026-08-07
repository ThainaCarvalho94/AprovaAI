/**
 * LE-08 — Mind Map Context: ViewModel oficial do Mapa Mental.
 * Fonte única de inteligência para renderização (web / mobile / revisão / missão).
 * O módulo Mind Map apenas consome — não calcula heurísticas.
 *
 * Fonte: Mentor Slice + árvore do Assunto (ContestTopicTree).
 */

import type { ContestTopicTree, ContestSubtopic } from '@/types/knowledge'
import type {
  MindMapCoachMatter,
  MindMapNodeOverlay,
  MindMapViewMode,
} from '@/types/mindmap'
import type {
  DailyMission,
  EstimatedCompletion,
  NextStudy,
  PreparationIndex,
  ReviewSchedule,
  StrengthContent,
} from './learning-engine'
import type { DashboardContestStatus } from '@/learning_engine/utils/dashboard-slice'

export type MindMapNodeRef = {
  contestSubtopicId: string
  officialSubtopicId: string | null
  label: string
  masteryPercent: number
  nodeId: string
}

export type MindMapTopicRef = {
  id: string
  name: string
  officialTopicId: string | null
  contestSubjectId: string
  completionPercent: number
  weight: number
  priority: number
}

export type MindMapFocus = {
  matter: string | null
  topic: string | null
  subtopic: string | null
  contestSubtopicId: string | null
  reason: string | null
}

export type MindMapMasterySummary = {
  topicPercent: number
  averageSubtopicPercent: number
  bySubtopic: Array<{
    contestSubtopicId: string
    label: string
    masteryPercent: number
  }>
}

export type MindMapProgressSummary = {
  subtopicsTotal: number
  subtopicsDone: number
  completionPercent: number
  overallContestPercent: number
}

export type MindMapSuggestedNavigation = {
  /** Próximo subassunto recomendado no mapa. */
  nextSubtopicId: string | null
  nextSubtopicLabel: string | null
  /** Ordem sugerida no percurso (ids). */
  pathOrder: string[]
  /** Alvo da missão no tópico atual, se houver. */
  missionSubtopicId: string | null
}

export type MindMapReviewMetadata = {
  pendingSubtopicIds: string[]
  schedule: ReviewSchedule
  recommendedReviewLabels: string[]
}

export type MindMapVisualMetadata = {
  mode: MindMapViewMode
  overlays: MindMapNodeOverlay[]
  pathLabels: string[]
  highlightedNodeIds: string[]
  hiddenNodeIds: string[]
}

/**
 * Contexto completo do Mapa Mental — pronto para renderização.
 */
export type MindMapContext = {
  contest: DashboardContestStatus
  mission: DailyMission | null
  currentTopic: MindMapTopicRef | null
  currentSubtopic: MindMapNodeRef | null
  highlightedPath: string[]
  highlightedNodes: MindMapNodeRef[]
  weakNodes: MindMapNodeRef[]
  strongNodes: MindMapNodeRef[]
  mastery: MindMapMasterySummary
  completion: EstimatedCompletion
  progress: MindMapProgressSummary
  suggestedNavigation: MindMapSuggestedNavigation
  recommendedReview: MindMapReviewMetadata['recommendedReviewLabels']
  recommendedStudy: NextStudy | null
  currentFocus: MindMapFocus
  nodeStates: MindMapNodeOverlay[]
  visualMetadata: MindMapVisualMetadata
  reviewMetadata: MindMapReviewMetadata
  /** Árvore Contest do Assunto (dados estruturais para o renderer). */
  topicTree: ContestTopicTree | null
  mode: MindMapViewMode
  coachMatters: MindMapCoachMatter[]
  preparation: PreparationIndex | null
  weakSubjects: StrengthContent[]
  strongSubjects: StrengthContent[]
  /** Subtópicos crus do tópico (atalho tipado). */
  subtopics: ContestSubtopic[]
}
