/**
 * LE-10 / LE-12 — Barrel INTERNO do Learning Engine.
 * Repositories nunca devem ser acessados fora deste módulo (ESLint LE-11/LE-12).
 * Externamente: learningEngineService via `@/learning_engine` apenas.
 */
export {
  learningEngineRepository,
  invalidateLearningEngineSnapshotCache,
  clearLearningEngineSnapshotCache,
  isValidPersonalizedCacheUserId,
  buildPersonalizedSnapshotCacheKey,
  LEARNING_ENGINE_SNAPSHOT_PRELOAD,
} from './learning-engine.repository'
