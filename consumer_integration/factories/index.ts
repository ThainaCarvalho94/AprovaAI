/**
 * consumer_integration/factories — composição-only.
 *
 * PR-CI-02: compõe Consumer Runtime + Knowledge Services (adapter thin).
 * PR-CI-03: runtime injetado pelo Learning Engine (CI não importa LE).
 * Applications usam `@/consumer_integration` (barrel).
 */

export { createConsumerIntegrationRuntime } from './create-consumer-integration-runtime'
export type { ConsumerIntegrationRuntimeDeps } from './create-consumer-integration-runtime'

export const CI_FACTORIES = {
  area: 'factories',
  phase: 'PR-CI-11' as const,
  status: 'consumer-integration-complete' as const,
  composesOnly: true as const,
  wired: true as const,
  knowledgeServices: true as const,
  dashboard: true as const,
  studySession: true as const,
  guidedStudy: true as const,
  coach: true as const,
  review: true as const,
  practice: true as const,
  mentor: true as const,
  /** CI factories não compõem LE (evita ciclo); LE → CI. */
  learningEngine: false as const,
} as const
