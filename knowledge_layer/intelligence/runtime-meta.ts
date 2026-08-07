/**
 * Identidade de fase do Intelligence Runtime (PR-INT-11).
 * Skeleton estrutural + persistência física + Organizational Knowledge
 * + Assembled Context Port & Interpretation Core
 * + Signal Families A (Evidence · Confidence · Ranking)
 * + Signal Families B (Priority · Weakness · Review)
 * + Recommendation Runtime (KlSignalBundleView → KlRecommendationView)
 * + Derived Intelligence Lifecycle (Summary · Graph View)
 * + Knowledge Services Extension (thin ports públicos)
 * + Architecture Tests consolidation (AT-INT-00…09)
 * + Final Cleanup & Docs Sync (AT-INT-10).
 *
 * Status oficial: `intelligence-runtime-complete`.
 * Não altera Foundation Runtime (`foundation-runtime-complete`).
 * Não altera Search Runtime (`search-runtime-complete`).
 */
export const INTELLIGENCE_RUNTIME_META = {
  module: 'knowledge_layer/intelligence' as const,
  boundedContext: 'intelligence' as const,
  phase: 'PR-INT-11' as const,
  status: 'intelligence-runtime-complete' as const,
  publicDoor: 'knowledge-services' as const,
  /** Schema físico materializado (PR-INT-02 / KL-03.3). */
  schemaOwner: 'kl_intelligence' as const,
  /**
   * Runtime composto e thin ports públicos via Knowledge Services (PR-INT-09).
   * Consumidores LE / Mentor permanecem fora (`consumersWired: false`).
   */
  wired: true as const,
  /** DDL/catálogo físicos presentes (PR-INT-02). */
  persistence: true as const,
  /** Lifecycle organizacional Subject/Topic/Concept/Relation (PR-INT-03). */
  organizational: true as const,
  /** Interpretation Core via Assembled Context (PR-INT-04). */
  interpretation: true as const,
  /** Recommendation Runtime (PR-INT-07). */
  recommendation: true as const,
  /** Signal Families A — Evidence · Confidence · Ranking (PR-INT-05). */
  signalFamilies: true as const,
  /** Signal Families B — Priority · Weakness · Review (PR-INT-06). */
  signalFamiliesB: true as const,
  /** Summary / Graph View lifecycle (PR-INT-08). */
  derivedLifecycle: true as const,
  consumersWired: false as const,
  /** IA / LLM — fora de escopo. */
  ai: false as const,
  /** Learning Engine / Mentor — fora de escopo. */
  learningEngine: false as const,
  mentorAi: false as const,
} as const

export type IntelligenceRuntimeMeta = typeof INTELLIGENCE_RUNTIME_META
