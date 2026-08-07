/**
 * knowledge_layer/intelligence/internal — adapters / ports de infraestrutura.
 *
 * PR-INT-03: OrganizationalWrite/Read + in-memory adapter.
 * PR-INT-04: AssembledContextPort + InterpretationStrategyProvider (contratos).
 * PR-INT-05: SignalStrategyProvider (contratos — sem IA).
 * PR-INT-06: SignalStrategyProvider estendido (Priority/Weakness/Review).
 * PR-INT-07: RecommendationStrategyProvider (contratos — sem IA).
 * PR-INT-08: DerivedRepository + DerivedStrategyProvider (Summary · Graph View).
 * PR-INT-11: finalização — intelligence-runtime-complete (adapters inalterados).
 * Applications NÃO importam este diretório (Boundary Freeze).
 */

export type {
  ConceptLifecycleStatus,
  ConceptRecord,
  InsertConceptInput,
  InsertRelationInput,
  InsertSubjectInput,
  InsertTopicInput,
  OrganizationalAttrPatch,
  OrganizationalReadPort,
  OrganizationalRepositoryPort,
  OrganizationalWritePort,
  RelationEndpointType,
  RelationLifecycleStatus,
  RelationRecord,
  RelationSoftPatch,
  SubjectLifecycleStatus,
  SubjectRecord,
  TopicLifecycleStatus,
  TopicRecord,
} from './organizational-repository.port'
export { createInMemoryOrganizationalRepository } from './organizational-repository.port'

export type {
  AssembledContextEnsureNeed,
  AssembledContextPort,
  InMemoryAssembledContextResolver,
} from './assembled-context.port'
export {
  createEmptyAssembledContext,
  createInMemoryAssembledContextPort,
} from './assembled-context.port'

export type { InterpretationStrategyProvider } from './interpretation-strategy.provider'
export { createStructuralInterpretationStrategy } from './interpretation-strategy.provider'

export type { SignalStrategyProvider } from './signal-strategy.provider'
export { createStructuralSignalStrategy } from './signal-strategy.provider'

export type { RecommendationStrategyProvider } from './recommendation-strategy.provider'
export { createStructuralRecommendationStrategy } from './recommendation-strategy.provider'

export type {
  DerivedRepositoryPort,
  GraphViewLifecycleStatus,
  GraphViewRecord,
  InsertPendingGraphViewInput,
  InsertPendingSummaryInput,
  MarkBuiltGraphViewPatch,
  MarkBuiltSummaryPatch,
  SummaryLifecycleStatus,
  SummaryRecord,
} from './derived-repository.port'
export { createInMemoryDerivedRepository } from './derived-repository.port'

export type {
  DerivedStrategyProvider,
  StructuralGraphViewBuild,
  StructuralSummaryBuild,
} from './derived-strategy.provider'
export { createStructuralDerivedStrategy } from './derived-strategy.provider'

export const KL_INTELLIGENCE_INTERNAL = {
  area: 'internal',
  phase: 'PR-INT-11' as const,
  status: 'intelligence-runtime-complete' as const,
  wired: true as const,
  assembledContextPort: true as const,
  organizationalRead: true as const,
  organizationalWrite: true as const,
  /** DDL/catálogo em repositories/ + migration; adapter org. in-memory. */
  persistence: true as const,
  /** Summary / Graph View lifecycle (PR-INT-08). */
  derivedLifecycle: true as const,
  interpretationStrategyProvider: true as const,
  signalStrategyProvider: true as const,
  recommendationStrategyProvider: true as const,
  derivedStrategyProvider: true as const,
  ai: false as const,
} as const
