/**
 * LE-12 / PR-S2-03 — Regras de domínio do Estudo Guiado.
 * Adapter interno do Learning Engine (via guidedSessionPort).
 * Applications NÃO importam este módulo — use useSessionSlice() via @/learning_engine.
 */
import {
  GUIDED_CHECKLIST_ITEMS,
  GUIDED_STEP_DEFINITIONS,
  GUIDED_STEP_ORDER,
} from '@/constants/study-steps'
import type { OfficialContentBundle } from '@/types/official-content'
import type {
  GuidedSessionDraft,
  GuidedSessionMetrics,
  GuidedSessionNotes,
  GuidedStepRuntime,
  GuidedStudyStepId,
  StudyTimerSelection,
} from '@/types/study'

export type GuidedStepAvailability = Record<GuidedStudyStepId, boolean>

function emptyMetrics(): GuidedSessionMetrics {
  return {
    questionsCorrect: 0,
    questionsWrong: 0,
    questionsAnswered: 0,
    flashcardsReviewed: 0,
    videosWatched: [],
    videosFavorited: [],
    checklist: Object.fromEntries(GUIDED_CHECKLIST_ITEMS.map((item) => [item.id, false])),
  }
}

/**
 * Regras de disponibilidade de cada etapa a partir do conteúdo oficial.
 * Etapas sem conteúdo são omitidas do fluxo (exceto as estruturais).
 */
export function resolveStepAvailability(
  bundle: OfficialContentBundle | null | undefined,
): GuidedStepAvailability {
  const has = Boolean(bundle?.hasContent)
  return {
    intro: true,
    objectives: has && (bundle?.objectives.length ?? 0) > 0,
    theory: has && Boolean(bundle?.theory),
    examples: has && (bundle?.examples.length ?? 0) > 0,
    comparisons: has && (bundle?.tips.length ?? 0) > 0,
    mistakes: has && (bundle?.mistakes.length ?? 0) > 0,
    summary_content: has && Boolean(bundle?.summary),
    law: has && (bundle?.laws.length ?? 0) > 0,
    jurisprudence: has && (bundle?.jurisprudence.length ?? 0) > 0,
    mindmap: has && (bundle?.mindMaps.length ?? 0) > 0,
    videos: has && (bundle?.videos.length ?? 0) > 0,
    questions: true,
    flashcards: true,
    checklist: true,
    coach: true,
  }
}

/** Disponibilidade mínima enquanto o bundle oficial ainda não resolveu. */
export function structuralStepAvailability(): GuidedStepAvailability {
  return {
    intro: true,
    objectives: false,
    theory: false,
    examples: false,
    comparisons: false,
    mistakes: false,
    summary_content: false,
    law: false,
    jurisprudence: false,
    mindmap: false,
    videos: false,
    questions: true,
    flashcards: true,
    checklist: true,
    coach: true,
  }
}

/**
 * Se a etapa atual sumiu ou conteúdo oficial surgiu antes da prática,
 * reposiciona para a primeira etapa disponível ainda não concluída.
 */
export function reconcileCurrentStep(
  draft: GuidedSessionDraft,
  availability: GuidedStepAvailability,
): GuidedStudyStepId {
  const completed = new Set(draft.completedStepIds)
  const firstIncomplete = GUIDED_STEP_ORDER.find(
    (id) => availability[id] && !completed.has(id),
  )

  if (!availability[draft.currentStepId]) {
    return firstIncomplete ?? firstAvailableStep(availability)
  }

  const practiceSteps: GuidedStudyStepId[] = [
    'questions',
    'flashcards',
    'checklist',
    'coach',
  ]
  if (!practiceSteps.includes(draft.currentStepId) || !firstIncomplete) {
    return draft.currentStepId
  }

  const firstIdx = GUIDED_STEP_ORDER.indexOf(firstIncomplete)
  const currentIdx = GUIDED_STEP_ORDER.indexOf(draft.currentStepId)
  if (firstIdx >= 0 && firstIdx < currentIdx) {
    return firstIncomplete
  }

  return draft.currentStepId
}

export function buildGuidedSteps(input: {
  availability: GuidedStepAvailability
  completedStepIds: GuidedStudyStepId[]
  currentStepId: GuidedStudyStepId
}): GuidedStepRuntime[] {
  const completed = new Set(input.completedStepIds)
  const availableIds = GUIDED_STEP_ORDER.filter((id) => input.availability[id])

  return availableIds.map((id) => {
    const def = GUIDED_STEP_DEFINITIONS[id]
    let status: GuidedStepRuntime['status'] = 'locked'
    if (completed.has(id)) status = 'done'
    else if (id === input.currentStepId) status = 'current'
    return { ...def, available: true, status }
  })
}

export function firstAvailableStep(availability: GuidedStepAvailability): GuidedStudyStepId {
  return GUIDED_STEP_ORDER.find((id) => availability[id]) ?? 'intro'
}

export function nextAvailableStep(
  current: GuidedStudyStepId,
  availability: GuidedStepAvailability,
): GuidedStudyStepId | null {
  const idx = GUIDED_STEP_ORDER.indexOf(current)
  for (let i = idx + 1; i < GUIDED_STEP_ORDER.length; i += 1) {
    const id = GUIDED_STEP_ORDER[i]
    if (availability[id]) return id
  }
  return null
}

export function previousAvailableStep(
  current: GuidedStudyStepId,
  availability: GuidedStepAvailability,
): GuidedStudyStepId | null {
  const idx = GUIDED_STEP_ORDER.indexOf(current)
  for (let i = idx - 1; i >= 0; i -= 1) {
    const id = GUIDED_STEP_ORDER[i]
    if (availability[id]) return id
  }
  return null
}

export function createGuidedDraft(input: {
  userId: string
  sessionId: string
  selection: StudyTimerSelection
  availability: GuidedStepAvailability
  startedAt?: string
  /** Quando true, o cronômetro continua a partir de startedAt (retomada sem draft local). */
  resumeFromStartedAt?: boolean
}): GuidedSessionDraft {
  const startedAt = input.startedAt ?? new Date().toISOString()
  const startedMs = Date.parse(startedAt)
  const resume =
    Boolean(input.resumeFromStartedAt) && Number.isFinite(startedMs) && startedMs > 0

  return {
    version: 1,
    userId: input.userId,
    sessionId: input.sessionId,
    userContestId: input.selection.userContestId,
    selection: { ...input.selection, sessionId: input.sessionId },
    currentStepId: firstAvailableStep(input.availability),
    completedStepIds: [],
    notes: {},
    metrics: emptyMetrics(),
    timer: {
      status: 'running',
      accumulatedMs: 0,
      pausedMs: 0,
      // Retomada: runningSince no wall-clock original → elapsed inclui tempo fora da aba.
      runningSince: resume ? startedMs : Date.now(),
      startedAt,
    },
    updatedAt: new Date().toISOString(),
  }
}

/**
 * Decide se o rascunho local deve ser reutilizado ao reabrir uma sessão ativa.
 * Exige ownership: draft.userId === userId.
 */
export function shouldReuseLocalDraft(
  draft: GuidedSessionDraft | null | undefined,
  sessionId: string,
  userContestId: string,
  userId: string,
): boolean {
  if (!draft) return false
  if (!draft.userId || draft.userId !== userId) return false
  return draft.sessionId === sessionId && draft.userContestId === userContestId
}

export function completeStepInDraft(
  draft: GuidedSessionDraft,
  stepId: GuidedStudyStepId,
  availability: GuidedStepAvailability,
): GuidedSessionDraft {
  const completed = draft.completedStepIds.includes(stepId)
    ? draft.completedStepIds
    : [...draft.completedStepIds, stepId]

  const next = nextAvailableStep(stepId, availability)
  const checklist = { ...draft.metrics.checklist }

  if (stepId === 'theory') checklist.theory = true
  if (stepId === 'examples') checklist.examples = true
  if (stepId === 'mindmap') checklist.mindmap = true
  if (stepId === 'questions') checklist.questions = true
  if (stepId === 'flashcards') checklist.flashcards = true
  if (stepId === 'checklist') checklist.mission = true

  return {
    ...draft,
    completedStepIds: completed,
    currentStepId: next ?? stepId,
    metrics: { ...draft.metrics, checklist },
    updatedAt: new Date().toISOString(),
  }
}

export function updateNoteInDraft(
  draft: GuidedSessionDraft,
  stepId: GuidedStudyStepId,
  note: string,
): GuidedSessionDraft {
  const notes: GuidedSessionNotes = { ...draft.notes, [stepId]: note }
  return { ...draft, notes, updatedAt: new Date().toISOString() }
}

export function mergeNotesText(notes: GuidedSessionNotes): string | null {
  const parts = Object.entries(notes)
    .filter(([, value]) => value?.trim())
    .map(([stepId, value]) => {
      const label = GUIDED_STEP_DEFINITIONS[stepId as GuidedStudyStepId]?.label ?? stepId
      return `[${label}]\n${value!.trim()}`
    })
  if (parts.length === 0) return null
  return parts.join('\n\n')
}

export function stepProgressPercent(steps: GuidedStepRuntime[]): number {
  if (steps.length === 0) return 0
  const done = steps.filter((s) => s.status === 'done').length
  return Math.round((done / steps.length) * 100)
}

export function currentStepIndex(steps: GuidedStepRuntime[]): {
  current: number
  total: number
} {
  const total = steps.filter((s) => s.id !== 'coach').length || steps.length
  const currentIdx = steps.findIndex((s) => s.status === 'current')
  const done = steps.filter((s) => s.status === 'done').length
  const current = currentIdx >= 0 ? Math.min(done + 1, total) : Math.min(done, total)
  return { current: Math.max(1, current), total: Math.max(1, total) }
}

export const guidedSessionService = {
  resolveStepAvailability,
  structuralStepAvailability,
  reconcileCurrentStep,
  buildGuidedSteps,
  firstAvailableStep,
  nextAvailableStep,
  previousAvailableStep,
  createGuidedDraft,
  shouldReuseLocalDraft,
  completeStepInDraft,
  updateNoteInDraft,
  mergeNotesText,
  stepProgressPercent,
  currentStepIndex,
  emptyMetrics,
}
