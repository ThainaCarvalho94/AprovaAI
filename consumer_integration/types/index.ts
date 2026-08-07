/**
 * consumer_integration/types — tipos do módulo Consumer Integration.
 *
 * Contratos de identidade / efêmeros estruturais (PR-CI-02…PR-CI-04).
 * Sem vetores, sem rows físicas, sem Asset, sem SQL, sem aggregates.
 * Sem duplicação de DTOs do Knowledge Layer.
 */

export type {
  CoachConsumerView,
  CoachNeed,
  ConsumerScope,
  DashboardCapability,
  DashboardConsumerNeed,
  DashboardConsumerView,
  GuidedStudyConsumerView,
  GuidedStudyNeed,
  MentorConsumerView,
  MentorNeed,
  PracticeConsumerView,
  PracticeNeed,
  ReviewConsumerView,
  ReviewNeed,
  StudySessionConsumerView,
  StudySessionNeed,
} from '../ports/public-types'

export const CI_TYPES = {
  area: 'types',
  phase: 'PR-CI-11' as const,
  status: 'consumer-integration-complete' as const,
  exposesVectors: false as const,
  exposesIndexRows: false as const,
  exposesAsset: false as const,
  exposesAggregates: false as const,
  exposesLearningEngine: false as const,
  exposesKnowledgeServices: false as const,
} as const
