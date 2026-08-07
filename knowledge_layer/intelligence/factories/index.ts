/**
 * knowledge_layer/intelligence/factories — composição-only.
 *
 * PR-INT-01: compõe Services placeholders.
 * PR-INT-03: compõe OrganizationalKnowledgeService.
 * PR-INT-04: compõe InterpretationService + AssembledContextPort.
 * PR-INT-05: compõe SignalsService + Signal Families A.
 * PR-INT-06: compõe Signal Families B (Priority/Weakness/Review).
 * PR-INT-07: compõe RecommendationService.
 * PR-INT-08: compõe DerivedIntelligenceService.
 * PR-INT-09: composição usada pelos thin Knowledge Services.
 * PR-INT-10: consolidação arquitetural (sem mudança funcional).
 * PR-INT-11: finalização — intelligence-runtime-complete (sem mudança funcional).
 * Applications NÃO importam este diretório (Boundary Freeze).
 */

export { createIntelligenceRuntime } from './create-intelligence-runtime'
export type { IntelligenceRuntimeDeps } from './create-intelligence-runtime'

export const KL_INTELLIGENCE_FACTORIES = {
  area: 'factories',
  phase: 'PR-INT-11' as const,
  status: 'intelligence-runtime-complete' as const,
  composesOnly: true as const,
  organizational: true as const,
  interpretation: true as const,
  signalFamilies: true as const,
  signalFamiliesB: true as const,
  recommendation: true as const,
  derivedLifecycle: true as const,
} as const
