/**
 * LE-08 — Mind Map Context Builder (puro).
 * Composição Mentor Slice + ContestTopicTree → MindMapContext.
 * Sem I/O, sem React Query, sem regras de algoritmo novas —
 * consolida heurísticas que estavam no módulo Mind Map.
 */
import type { ContestProgressStatus, ContestSubtopic, ContestTopicTree } from '@/types/knowledge'
import type {
  MindMapCoachMatter,
  MindMapNodeOverlay,
  MindMapNodeVisualStatus,
  MindMapViewMode,
} from '@/types/mindmap'
import type { MentorSlice } from './mentor-slice'
import { buildEmptyMentorSlice } from './mentor-slice'
import { buildReviewContextFromMentor } from './review-context'
import type {
  MindMapContext,
  MindMapFocus,
  MindMapNodeRef,
  MindMapTopicRef,
} from '@/learning_engine/types/mind-map-context'

/** Mesmo contrato de id Mermaid usado pelo renderer (`n0`, `n1`, …). */
export function mindMapNodeId(index: number): string {
  return `n${index}`
}

function examStarsFromWeightPriority(
  weight: number,
  priority: number,
): 1 | 2 | 3 | 4 | 5 {
  const score = weight * 0.6 + priority * 0.4
  if (score >= 8) return 5
  if (score >= 6) return 4
  if (score >= 4) return 3
  if (score >= 2) return 2
  return 1
}

function desempenhoBand(
  mastery: number,
): MindMapNodeOverlay['desempenhoBand'] {
  if (mastery >= 70) return 'high'
  if (mastery >= 40) return 'medium'
  return 'low'
}

function visualStatus(
  sub: ContestSubtopic,
  reviewPending: Set<string>,
): MindMapNodeVisualStatus {
  if (reviewPending.has(sub.id)) return 'review_pending'
  if (sub.status === 'completed' || sub.status === 'mastered') return 'completed'
  if (sub.status === 'in_progress') return 'in_progress'
  return 'not_started'
}

function isPendingLike(status: ContestProgressStatus): boolean {
  return status === 'not_started' || status === 'in_progress'
}

function sortedSubtopics(topicTree: ContestTopicTree): ContestSubtopic[] {
  return [...topicTree.subtopics].sort((a, b) => a.sortOrder - b.sortOrder)
}

/**
 * IDs de subassuntos com revisão crítica/hoje no tópico atual.
 * Heurística consolidada (antes em use-mind-map).
 */
export function resolveReviewPendingSubtopicIds(input: {
  mentor: MentorSlice
  topicId: string
  topicTree: ContestTopicTree | null
}): string[] {
  const { mentor, topicId, topicTree } = input
  /** LE-09 — schedule via Review Context (mesma fonte do Mentor). */
  const schedule = buildReviewContextFromMentor(mentor).schedule
  const ids = new Set<string>()
  for (const item of [...schedule.critical, ...schedule.today]) {
    if (item.subtopicId) ids.add(item.subtopicId)
    if (!item.subtopicId && item.topicId === topicId && topicTree) {
      for (const s of topicTree.subtopics) ids.add(s.id)
    }
  }
  return [...ids]
}

/**
 * Percurso destacado no Assunto (nextStudy + plano do dia + gaps).
 * Heurística consolidada (antes em use-mind-map).
 */
export function resolvePathSubtopicIds(input: {
  mentor: MentorSlice
  topicId: string
  topicTree: ContestTopicTree | null
}): string[] {
  const { mentor, topicId, topicTree } = input
  const ids: string[] = []
  if (!topicTree) return ids

  const nextStudy = mentor.nextStudy
  if (nextStudy?.topicId === topicId && nextStudy.subtopicId) {
    ids.push(nextStudy.subtopicId)
  }

  const planItems = mentor.dailyPlan.items.filter((i) => i.topicId === topicId)
  for (const item of planItems) {
    if (item.subtopicId && !ids.includes(item.subtopicId)) {
      ids.push(item.subtopicId)
    }
  }

  if (ids.length < 3) {
    const sorted = sortedSubtopics(topicTree)
    for (const s of sorted) {
      if (ids.length >= 3) break
      if (
        (s.status === 'not_started' ||
          s.status === 'in_progress' ||
          s.masteryPercent < 50) &&
        !ids.includes(s.id)
      ) {
        ids.push(s.id)
      }
    }
  }

  return ids
}

export function resolveCurrentSubtopicId(input: {
  mentor: MentorSlice
  topicId: string
  pathSubtopicIds: string[]
}): string | null {
  const { mentor, topicId, pathSubtopicIds } = input
  if (mentor.nextStudy?.topicId === topicId) {
    return mentor.nextStudy.subtopicId
  }
  return pathSubtopicIds[0] ?? null
}

/**
 * Overlays / estados visuais dos nós (antes em mode-overlays).
 */
export function buildMindMapNodeOverlays(input: {
  topicTree: ContestTopicTree
  mode: MindMapViewMode
  reviewPendingSubtopicIds: string[]
  pathSubtopicIds: string[]
  currentSubtopicId: string | null
  mission: MentorSlice['mission']
  nextStudy: MentorSlice['nextStudy']
}): MindMapNodeOverlay[] {
  const { topicTree, mode } = input
  const reviewSet = new Set(input.reviewPendingSubtopicIds)
  const pathIds = input.pathSubtopicIds
  const pathIndex = new Map(pathIds.map((id, i) => [id, i + 1]))

  const missionSubId =
    input.mission?.topicId === topicTree.id ? input.mission.subtopicId : null

  const currentId =
    input.currentSubtopicId ??
    input.nextStudy?.subtopicId ??
    pathIds[0] ??
    null

  return sortedSubtopics(topicTree).map((sub, index) => {
    const nodeId = mindMapNodeId(index)
    const status = visualStatus(sub, reviewSet)
    const mastery = sub.masteryPercent
    const stars = examStarsFromWeightPriority(topicTree.weight, topicTree.priority)

    let hidden = false
    let highlight = false

    switch (mode) {
      case 'review': {
        const weak = mastery < 50
        const pending = isPendingLike(sub.status) || reviewSet.has(sub.id)
        hidden = !(pending || weak || reviewSet.has(sub.id))
        highlight = !hidden
        break
      }
      case 'path': {
        highlight = pathIndex.has(sub.id) || sub.id === currentId
        break
      }
      case 'mission': {
        highlight = Boolean(missionSubId && sub.id === missionSubId)
        break
      }
      case 'concurso':
      case 'desempenho':
      case 'progress':
      case 'coach':
      default:
        highlight = false
        break
    }

    return {
      nodeId,
      contestSubtopicId: sub.id,
      officialSubtopicId: sub.officialSubtopicId,
      label: sub.name,
      visualStatus: status,
      masteryPercent: mastery,
      examStars: stars,
      hidden,
      highlight,
      pathOrder: pathIndex.get(sub.id) ?? null,
      isCurrent: sub.id === currentId,
      isMissionTarget: Boolean(missionSubId && sub.id === missionSubId),
      desempenhoBand: desempenhoBand(mastery),
    }
  })
}

export function buildCoachMattersFromMentor(
  mentor: MentorSlice,
  matters?: Array<{
    id: string
    name: string
    progressPercent: number
    isEnabled?: boolean
    sortOrder?: number
  }>,
): MindMapCoachMatter[] {
  if (matters && matters.length > 0) {
    return [...matters]
      .filter((m) => m.isEnabled !== false)
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
      .map((m) => ({
        id: m.id,
        name: m.name,
        progressPercent: m.progressPercent,
      }))
  }

  // Fallback: matérias já conhecidas pelo Mentor (prioridades + fracos + fortes).
  const seen = new Set<string>()
  const out: MindMapCoachMatter[] = []
  for (const item of [
    ...mentor.priorities.map((p) => ({
      id: p.matterId ?? p.matterName,
      name: p.matterName,
      progressPercent: 0,
    })),
    ...mentor.weakSubjects.map((s) => ({
      id: s.matterId ?? s.matterName,
      name: s.matterName,
      progressPercent: s.masteryPercent ?? 0,
    })),
    ...mentor.strongSubjects.map((s) => ({
      id: s.matterId ?? s.matterName,
      name: s.matterName,
      progressPercent: s.masteryPercent ?? 0,
    })),
  ]) {
    if (seen.has(item.id)) continue
    seen.add(item.id)
    out.push(item)
  }
  return out
}

function topicRefFromTree(tree: ContestTopicTree): MindMapTopicRef {
  return {
    id: tree.id,
    name: tree.name,
    officialTopicId: tree.officialTopicId,
    contestSubjectId: tree.contestSubjectId,
    completionPercent: tree.completionPercent,
    weight: tree.weight,
    priority: tree.priority,
  }
}

function nodeRefFromOverlay(o: MindMapNodeOverlay): MindMapNodeRef {
  return {
    contestSubtopicId: o.contestSubtopicId,
    officialSubtopicId: o.officialSubtopicId,
    label: o.label,
    masteryPercent: o.masteryPercent,
    nodeId: o.nodeId,
  }
}

function buildFocus(input: {
  mentor: MentorSlice
  currentSubtopic: MindMapNodeRef | null
  topicTree: ContestTopicTree | null
}): MindMapFocus {
  const { mentor, currentSubtopic, topicTree } = input
  const next = mentor.nextStudy
  const mission = mentor.mission
  return {
    matter: next?.matterName ?? mission?.matterName ?? null,
    topic: topicTree?.name ?? next?.topicName ?? mission?.topicName ?? null,
    subtopic:
      currentSubtopic?.label ??
      next?.subtopicName ??
      mission?.subtopicName ??
      null,
    contestSubtopicId:
      currentSubtopic?.contestSubtopicId ??
      (next && topicTree && next.topicId === topicTree.id
        ? next.subtopicId
        : null) ??
      (mission && topicTree && mission.topicId === topicTree.id
        ? mission.subtopicId
        : null) ??
      null,
    reason: next?.reason ?? null,
  }
}

export type BuildMindMapContextInput = {
  mentor: MentorSlice
  topicTree: ContestTopicTree | null
  mode?: MindMapViewMode
  matters?: Array<{
    id: string
    name: string
    progressPercent: number
    isEnabled?: boolean
    sortOrder?: number
  }>
}

/**
 * Monta o contexto oficial do Mapa Mental.
 * Toda inteligência de path / foco / overlays / revisão fica aqui.
 */
export function buildMindMapContext(
  input: BuildMindMapContextInput,
): MindMapContext {
  const mentor = input.mentor
  const topicTree = input.topicTree
  const mode = input.mode ?? 'progress'
  const topicId = topicTree?.id ?? ''
  /** LE-09 — revisões via Review Context (sem recalcular schedule). */
  const review = buildReviewContextFromMentor(mentor)

  const reviewPendingSubtopicIds = resolveReviewPendingSubtopicIds({
    mentor,
    topicId,
    topicTree,
  })
  const pathSubtopicIds = resolvePathSubtopicIds({
    mentor,
    topicId,
    topicTree,
  })
  const currentSubtopicId = resolveCurrentSubtopicId({
    mentor,
    topicId,
    pathSubtopicIds,
  })

  const overlays = topicTree
    ? buildMindMapNodeOverlays({
        topicTree,
        mode,
        reviewPendingSubtopicIds,
        pathSubtopicIds,
        currentSubtopicId,
        mission: mentor.mission,
        nextStudy: mentor.nextStudy,
      })
    : []

  const byId = new Map(overlays.map((o) => [o.contestSubtopicId, o]))

  const currentOverlay = currentSubtopicId
    ? byId.get(currentSubtopicId) ?? null
    : null
  const currentSubtopic = currentOverlay
    ? nodeRefFromOverlay(currentOverlay)
    : null

  const highlightedNodes = overlays
    .filter((o) => o.highlight)
    .map(nodeRefFromOverlay)

  const weakNodes = overlays
    .filter((o) => o.masteryPercent < 50)
    .map(nodeRefFromOverlay)

  const strongNodes = overlays
    .filter((o) => o.masteryPercent >= 70)
    .map(nodeRefFromOverlay)

  const pathLabels = overlays
    .filter((o) => o.pathOrder != null)
    .sort((a, b) => (a.pathOrder ?? 0) - (b.pathOrder ?? 0))
    .map((o) => o.label)

  const recommendedReviewLabels = overlays
    .filter(
      (o) =>
        reviewPendingSubtopicIds.includes(o.contestSubtopicId) ||
        o.visualStatus === 'review_pending',
    )
    .map((o) => o.label)

  const missionSubtopicId =
    mentor.mission?.topicId === topicId ? mentor.mission.subtopicId : null

  const avgMastery =
    overlays.length === 0
      ? 0
      : Math.round(
          overlays.reduce((sum, o) => sum + o.masteryPercent, 0) /
            overlays.length,
        )

  const coachMatters = buildCoachMattersFromMentor(mentor, input.matters)

  return {
    contest: mentor.contest,
    mission: mentor.mission,
    currentTopic: topicTree ? topicRefFromTree(topicTree) : null,
    currentSubtopic,
    highlightedPath: pathSubtopicIds,
    highlightedNodes,
    weakNodes,
    strongNodes,
    mastery: {
      topicPercent: topicTree?.completionPercent ?? 0,
      averageSubtopicPercent: avgMastery,
      bySubtopic: overlays.map((o) => ({
        contestSubtopicId: o.contestSubtopicId,
        label: o.label,
        masteryPercent: o.masteryPercent,
      })),
    },
    completion: mentor.completion,
    progress: {
      subtopicsTotal: topicTree?.subtopicsTotal ?? overlays.length,
      subtopicsDone: topicTree?.subtopicsDone ?? strongNodes.length,
      completionPercent: topicTree?.completionPercent ?? 0,
      overallContestPercent: mentor.contestProgress.overallPercent,
    },
    suggestedNavigation: {
      nextSubtopicId: currentSubtopicId,
      nextSubtopicLabel: currentSubtopic?.label ?? null,
      pathOrder: pathSubtopicIds,
      missionSubtopicId,
    },
    recommendedReview: recommendedReviewLabels,
    recommendedStudy: mentor.nextStudy,
    currentFocus: buildFocus({ mentor, currentSubtopic, topicTree }),
    nodeStates: overlays,
    visualMetadata: {
      mode,
      overlays,
      pathLabels,
      highlightedNodeIds: overlays.filter((o) => o.highlight).map((o) => o.nodeId),
      hiddenNodeIds: overlays.filter((o) => o.hidden).map((o) => o.nodeId),
    },
    reviewMetadata: {
      pendingSubtopicIds: reviewPendingSubtopicIds,
      schedule: review.schedule,
      recommendedReviewLabels,
    },
    topicTree,
    mode,
    coachMatters,
    preparation: mentor.preparation,
    weakSubjects: mentor.weakSubjects,
    strongSubjects: mentor.strongSubjects,
    subtopics: topicTree ? sortedSubtopics(topicTree) : [],
  }
}

export function buildEmptyMindMapContext(options?: {
  userId?: string
  mode?: MindMapViewMode
}): MindMapContext {
  return buildMindMapContext({
    mentor: buildEmptyMentorSlice(options),
    topicTree: null,
    mode: options?.mode ?? 'progress',
  })
}
