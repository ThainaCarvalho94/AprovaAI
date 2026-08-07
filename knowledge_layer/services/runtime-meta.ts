/**
 * Identidade de fase compartilhada entre barrel e KnowledgeService.
 * Evita circular import barrel ↔ service.
 *
 * PR-KL-08 — Sprint 1 Foundation Runtime consolidada (congelada).
 * PR-SR-07/08 estendem a porta pública sem alterar este status de Foundation.
 */
export const KNOWLEDGE_LAYER_RUNTIME_META = {
  module: 'knowledge_layer' as const,
  publicSurface: '@/knowledge_layer' as const,
  phase: 'PR-KL-08' as const,
  status: 'foundation-runtime-complete' as const,
}
