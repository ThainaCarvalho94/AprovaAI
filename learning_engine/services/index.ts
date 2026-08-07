/**
 * LE-10 / LE-12 — Barrel interno de services do Learning Engine.
 *
 * Consumidores externos NÃO devem importar este caminho.
 * Use exclusivamente `@/learning_engine` (ESLint LE-11 / LE-12).
 *
 * Reexport mantido apenas para organização interna do módulo.
 */
export {
  learningEngineService,
  type DashboardSlice,
  type SessionSlice,
  type MentorSlice,
  type UpdateLearningStateResult,
  type SessionPracticeMetrics,
} from './learning-engine.service'
