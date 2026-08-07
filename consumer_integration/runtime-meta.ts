/**
 * Identidade de fase do Consumer Integration Runtime (PR-CI-11).
 *
 * Dashboard + Study Session + Coach + Review + Practice + Mentor AI
 * funcionais via Learning Engine → Consumer Runtime → KS.
 * Guided Study = capability interna da Study Session (G-CI-06).
 *
 * Status oficial: `consumer-integration-complete`.
 * Sprint 4 encerrada no runtime; próximo passo = Architecture Gate AV-CI-02.
 * Não altera Foundation Runtime (`foundation-runtime-complete`).
 * Não altera Search Runtime (`search-runtime-complete`).
 * Não altera Intelligence Runtime (`intelligence-runtime-complete`).
 */
export const CONSUMER_INTEGRATION_RUNTIME_META = {
  module: 'consumer_integration' as const,
  boundedContext: 'consumer-integration' as const,
  phase: 'PR-CI-11' as const,
  status: 'consumer-integration-complete' as const,
  /** Dashboard + Study Session + Coach + Review + Practice + Mentor funcionais. */
  wired: true as const,
  /** Todos os consumers oficiais wired (fechamento Sprint 4). */
  consumersWired: {
    dashboard: true as const,
    studySession: true as const,
    guidedStudy: true as const,
    coach: true as const,
    review: true as const,
    practice: true as const,
    mentor: true as const,
  },
  foundation: 'foundation-runtime-complete' as const,
  search: 'search-runtime-complete' as const,
  intelligence: 'intelligence-runtime-complete' as const,
  /** Learning Engine — orquestra este runtime (PR-CI-03). */
  learningEngine: true as const,
  /** Knowledge Services — injetado via factory + adapter thin. */
  knowledgeServices: true as const,
  /** Mentor AI — KS wired via MentorConsumer (PR-CI-09). */
  mentorAi: true as const,
  dashboard: true as const,
  studySession: true as const,
  guidedStudy: true as const,
  coach: true as const,
  review: true as const,
  practice: true as const,
  mentor: true as const,
} as const

export type ConsumerIntegrationRuntimeMeta =
  typeof CONSUMER_INTEGRATION_RUNTIME_META
