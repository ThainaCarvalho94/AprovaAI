/**
 * LE-03 — Contrato do pipeline oficial de atualização do Learning Engine.
 * A execução vive em learningEngineService.updateLearningState().
 * Questões, Flashcards e Sessão devem produzir exatamente estes passos.
 */

import type {
  DailyMission,
  LearningEngineSnapshot,
  PreparationIndex,
} from '../types/learning-engine'
import type { MissionCard } from './mission-card'

/** Passos oficiais na ordem canônica (domínio). */
export const LEARNING_STATE_PIPELINE_STEPS = [
  'mission_transition',
  'invalidate_snapshot',
  'load_snapshot',
  'contest_progress',
  'preparation_index',
  'learning_metrics',
  'daily_mission',
  'mission_card',
] as const

export type LearningStatePipelineStep =
  (typeof LEARNING_STATE_PIPELINE_STEPS)[number]

export type UpdateLearningStateMissionAction = 'complete' | 'none'

export type UpdateLearningStateInput = {
  userContestId: string
  userId?: string
  /**
   * Transição opcional da Missão (máquina LE-02).
   * Sessão completa usa `complete`; Questões/Flashcards usam `none`/omit.
   */
  mission?: {
    recommendationId: string
    action: UpdateLearningStateMissionAction
  }
}

/** Resultado público de updateLearningState (LE-03 / LE-10). */
export type UpdateLearningStateResult = {
  snapshot: LearningEngineSnapshot
  preparation: PreparationIndex
  mission: DailyMission | null
  missionCard: MissionCard | null
}

/** Métricas de prática opcionais ao concluir sessão. */
export type SessionPracticeMetrics = {
  questionsAnswered: number
  questionsCorrect: number
  flashcardsReviewed: number
}

/**
 * Plano determinístico do pipeline — idêntico para Questão, Flashcard e Sessão.
 * A única variação é se a transição de missão é aplicada (`mission_transition`).
 */
export function planLearningStatePipeline(input?: {
  completeMission?: boolean
}): LearningStatePipelineStep[] {
  const completeMission = Boolean(input?.completeMission)
  return LEARNING_STATE_PIPELINE_STEPS.filter((step) => {
    if (step === 'mission_transition') return completeMission
    return true
  })
}

/** Passos compartilhados (sem a transição opcional de missão). */
export function coreLearningStatePipelineSteps(): LearningStatePipelineStep[] {
  return planLearningStatePipeline({ completeMission: false })
}
