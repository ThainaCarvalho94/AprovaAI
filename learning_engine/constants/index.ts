/**
 * LE-10 — Constantes INTERNAS do Learning Engine.
 * Não importar de fora do módulo.
 */
/** Pesos do motor de prioridade (soma = 1). */
export const PRIORITY_WEIGHTS = {
  matterWeight: 0.25,
  progressGap: 0.2,
  timeSinceStudy: 0.15,
  examProximity: 0.15,
  userLevel: 0.1,
  performance: 0.15,
} as const

/** Pesos do cálculo de domínio (soma ≈ 1). */
export const MASTERY_WEIGHTS = {
  hours: 0.15,
  questions: 0.2,
  accuracy: 0.25,
  reviews: 0.15,
  flashcards: 0.15,
  frequency: 0.1,
} as const

/** Pesos do Índice de Preparação (soma = 1). */
export const PREPARATION_WEIGHTS = {
  editalCompletion: 0.2,
  masteryAverage: 0.2,
  regularity: 0.15,
  reviewCompletion: 0.1,
  accuracy: 0.15,
  missionCompletion: 0.1,
  timeRemaining: 0.1,
} as const

export const MASTERED_THRESHOLD = 75
export const WEAK_THRESHOLD = 45

/** Minutos padrão quando o catálogo não informa estimativa. */
export const DEFAULT_STUDY_MINUTES = 40
export const DEFAULT_QUESTIONS_COUNT = 15
export const DEFAULT_FLASHCARDS_COUNT = 8

/** XP base da Missão do Dia (gamificação preparatória — sem economia de XP persistida ainda). */
export const MISSION_BASE_XP = 100
export const MISSION_XP_PER_MINUTE = 0.5

export const DAILY_PLAN_MAX_ITEMS = 5

export const PREPARATION_BANDS = {
  critical: { max: 39, label: 'Preparação inicial', colorToken: 'destructive' as const },
  developing: { max: 59, label: 'Em desenvolvimento', colorToken: 'chart-4' as const },
  solid: { max: 79, label: 'Boa preparação', colorToken: 'primary' as const },
  strong: { max: 100, label: 'Preparação avançada', colorToken: 'chart-5' as const },
} as const
