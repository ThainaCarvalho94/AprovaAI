/**
 * Tipos do Learning Engine (uso interno).
 * API pública de tipos: importar via `@/learning_engine` (não este barrel).
 * ESLint LE-11/LE-12 bloqueia `@/learning_engine/types` fora do módulo.
 */
export type * from './learning-engine'
export type * from './ai-context'
export type * from './mind-map-context'
export type * from './review-context'
export {
  AI_CONTEXT_CAPABILITIES,
  AI_CONTEXT_READY_CAPABILITIES,
} from './ai-context'
