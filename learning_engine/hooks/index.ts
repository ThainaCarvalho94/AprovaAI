/**
 * LE-10 / LE-11 / LE-12 — Barrel interno de hooks do Learning Engine.
 *
 * Consumidores externos NÃO devem importar `@/learning_engine/hooks`.
 * Use exclusivamente `@/learning_engine` (ESLint LE-11 / LE-12).
 * Mutations de sessão permanecem em use-learning-engine.ts (uso interno do Session Slice).
 */
export {
  useAccuracyBySubject,
  useActiveLearningSession,
  useDueFlashcards,
  useMentorSlice,
  useAiContext,
  useMindMapContext,
  useReviewContext,
  useStatisticsSummary,
  useWeekHours,
} from './use-learning-engine'
export { useSessionSlice, type UseSessionSliceResult } from './use-session-slice'
