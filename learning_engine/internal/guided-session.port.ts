/**
 * LE-12 / PR-S2-03 — Port interno do Guided Session runtime.
 *
 * Único caminho do Learning Engine para:
 * - guidedSessionRepository (persistência de draft)
 * - guidedSessionService (regras de etapas / draft)
 *
 * Applications NÃO importam este módulo (ESLint LE-11: internal/).
 * Consumo: learningEngineService.guidedSession → este port.
 * Reset de drafts permanece no Session Lifecycle (platform/session).
 */
import { guidedSessionRepository } from '@/repositories/guided-session.repository'
import {
  guidedSessionService,
  type GuidedStepAvailability,
} from '@/services/guided-session.service'
import type { OfficialContentBundle } from '@/types/official-content'
import type {
  GuidedSessionDraft,
  GuidedSessionNotes,
  GuidedStepRuntime,
  GuidedStudyStepId,
  StudyTimerSelection,
} from '@/types/study'

export type { GuidedStepAvailability }

export const guidedSessionPort = {
  // ── Persistência (repository) ─────────────────────────────────────────────

  loadDraft(userId?: string | null): GuidedSessionDraft | null {
    return guidedSessionRepository.load(userId)
  },

  saveDraft(
    userId: string | null | undefined,
    draft: GuidedSessionDraft,
  ): void {
    guidedSessionRepository.save(userId, draft)
  },

  clearDraft(userId?: string | null): void {
    guidedSessionRepository.clear(userId)
  },

  /** contestSubtopicId do draft hidratado — usado na retomada de conteúdo. */
  loadDraftSubtopicId(userId?: string | null): string | null {
    return this.loadDraft(userId)?.selection.contestSubtopicId ?? null
  },

  // ── Regras de domínio (service) ───────────────────────────────────────────

  resolveStepAvailability(
    bundle: OfficialContentBundle | null | undefined,
  ): GuidedStepAvailability {
    return guidedSessionService.resolveStepAvailability(bundle)
  },

  structuralStepAvailability(): GuidedStepAvailability {
    return guidedSessionService.structuralStepAvailability()
  },

  reconcileCurrentStep(
    draft: GuidedSessionDraft,
    availability: GuidedStepAvailability,
  ): GuidedStudyStepId {
    return guidedSessionService.reconcileCurrentStep(draft, availability)
  },

  buildGuidedSteps(input: {
    availability: GuidedStepAvailability
    completedStepIds: GuidedStudyStepId[]
    currentStepId: GuidedStudyStepId
  }): GuidedStepRuntime[] {
    return guidedSessionService.buildGuidedSteps(input)
  },

  previousAvailableStep(
    current: GuidedStudyStepId,
    availability: GuidedStepAvailability,
  ): GuidedStudyStepId | null {
    return guidedSessionService.previousAvailableStep(current, availability)
  },

  createGuidedDraft(input: {
    userId: string
    sessionId: string
    selection: StudyTimerSelection
    availability: GuidedStepAvailability
    startedAt?: string
    resumeFromStartedAt?: boolean
  }): GuidedSessionDraft {
    return guidedSessionService.createGuidedDraft(input)
  },

  shouldReuseLocalDraft(
    draft: GuidedSessionDraft | null | undefined,
    sessionId: string,
    userContestId: string,
    userId: string,
  ): boolean {
    return guidedSessionService.shouldReuseLocalDraft(
      draft,
      sessionId,
      userContestId,
      userId,
    )
  },

  completeStepInDraft(
    draft: GuidedSessionDraft,
    stepId: GuidedStudyStepId,
    availability: GuidedStepAvailability,
  ): GuidedSessionDraft {
    return guidedSessionService.completeStepInDraft(draft, stepId, availability)
  },

  updateNoteInDraft(
    draft: GuidedSessionDraft,
    stepId: GuidedStudyStepId,
    note: string,
  ): GuidedSessionDraft {
    return guidedSessionService.updateNoteInDraft(draft, stepId, note)
  },

  mergeNotesText(notes: GuidedSessionNotes): string | null {
    return guidedSessionService.mergeNotesText(notes)
  },

  stepProgressPercent(steps: GuidedStepRuntime[]): number {
    return guidedSessionService.stepProgressPercent(steps)
  },

  currentStepIndex(steps: GuidedStepRuntime[]): {
    current: number
    total: number
  } {
    return guidedSessionService.currentStepIndex(steps)
  },

  emptyMetrics() {
    return guidedSessionService.emptyMetrics()
  },
}
