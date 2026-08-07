/**
 * PLA-02 §8 — Session Reset orchestrator.
 *
 * Coordena owners exclusivamente via APIs públicas.
 * Não acessa localStorage, QueryClient, Maps nem estado interno dos owners.
 * Não altera Auth / signOut / SIGNED_OUT (PR-05).
 */

import { resetAppQueryClient } from '@/lib/react-query/app-query-client'
import { clearLearningEngineSnapshotCache } from '@/learning_engine'
import { clearContestNavSelection } from '@/modules/contests/context/contest-nav-clear'
import { clearPendingLaunch } from '@/modules/study/context/study-launch-clear'
import { guidedSessionRepository } from '@/repositories/guided-session.repository'
import { invalidateSubjectsEnsureCache } from '@/repositories/subjects.repository'

/** Etapas reportadas na ordem obrigatória PLA-02 §8 (etapa 6 expandida em holders). */
export const SESSION_RESET_STEP_IDS = [
  'react-query',
  'learning-engine',
  'subjects',
  'guided-session',
  'session-storage',
  'study-launch',
  'contest-navigation',
  'guided-drafts',
  'snapshots',
  'temporary-state',
] as const

export type SessionResetStepId = (typeof SESSION_RESET_STEP_IDS)[number]

export type SessionResetStepResult = {
  step: SessionResetStepId
  ok: boolean
  error?: string
}

export type SessionResetResult = {
  /** false se qualquer owner falhou (PLA-02 I9 — parcial ≠ sucesso). */
  ok: boolean
  steps: SessionResetStepResult[]
}

export type SessionResetOptions = {
  /** userId da sessão encerrada — usado pelo owner Guided Session. */
  userId?: string | null
  /**
   * Substitui runners padrão (testes / injeção).
   * A ordem dos steps permanece a de SESSION_RESET_STEP_IDS.
   */
  owners?: Partial<Record<SessionResetStepId, () => void>>
}

/**
 * PLA-02 §8 #5 — Persistência de sessão personalizada.
 * Hoje a aplicação não grava estado personalizado em sessionStorage.
 */
function clearPersonalizedSessionStorage(): void {
  // noop documentado — sem owner de sessionStorage personalizado no app.
}

/**
 * PLA-02 §8 #9 — Estados temporários restantes.
 * Toasts / refs de unmount são efêmeros; holders persistentes já limpos na etapa 6.
 */
function clearRemainingTemporaryState(): void {
  // noop documentado — sem holders temporários adicionais registrados.
}

function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message
  return String(error)
}

function buildDefaultOwners(
  userId?: string | null,
): Record<SessionResetStepId, () => void> {
  return {
    'react-query': () => resetAppQueryClient(),
    'learning-engine': () => clearLearningEngineSnapshotCache(),
    subjects: () => invalidateSubjectsEnsureCache(),
    'guided-session': () => guidedSessionRepository.clear(userId),
    'session-storage': () => clearPersonalizedSessionStorage(),
    'study-launch': () => clearPendingLaunch(),
    'contest-navigation': () => clearContestNavSelection(),
    'guided-drafts': () => guidedSessionRepository.clear(userId),
    snapshots: () => clearLearningEngineSnapshotCache(),
    'temporary-state': () => clearRemainingTemporaryState(),
  }
}

/**
 * Executa o Session Reset completo na ordem PLA-02 §8.
 * Idempotente. Falha de um owner é registrada e não interrompe os demais.
 */
export function performSessionReset(
  options?: SessionResetOptions,
): SessionResetResult {
  const defaults = buildDefaultOwners(options?.userId)
  const overrides = options?.owners ?? {}
  const steps: SessionResetStepResult[] = []

  for (const stepId of SESSION_RESET_STEP_IDS) {
    const run = overrides[stepId] ?? defaults[stepId]
    try {
      run()
      steps.push({ step: stepId, ok: true })
    } catch (error) {
      const message = errorMessage(error)
      console.error(`[SessionReset] owner "${stepId}" failed:`, error)
      steps.push({ step: stepId, ok: false, error: message })
    }
  }

  return {
    ok: steps.every((step) => step.ok),
    steps,
  }
}
