/**
 * knowledge_layer/repositories/kl-intelligence.repository — ownership físico.
 *
 * PR-INT-02: ownership de schema kl_intelligence (estrutura).
 * PR-INT-03: contratos de lifecycle organizacional (sem I/O SQL neste módulo).
 * PR-INT-08: contratos de lifecycle derivado Summary / Graph View.
 * PR-INT-10: consolidação arquitetural (sem mudança de ownership).
 * PR-INT-11: finalização — intelligence-runtime-complete (ownership inalterado).
 * Runtime adapters vivem em intelligence/internal (Boundary Freeze).
 *
 * Ownership: schema kl_intelligence apenas.
 * Lê identidade canônica via FKs (workspace); nunca escreve kl_core / kl_search.
 * Applications NÃO importam este módulo (Boundary Freeze).
 * Outcomes / Signals / Rankings / Recommendation NÃO possuem tabela.
 */

import {
  KL_INTELLIGENCE_DERIVED_STRUCTURES,
  KL_INTELLIGENCE_ORG_STRUCTURES,
  KL_INTELLIGENCE_STRUCTURES,
} from '../constants/schemas'
import type {
  KlConceptRow,
  KlGraphViewRow,
  KlRelationRow,
  KlSubjectRow,
  KlSummaryRow,
  KlTopicRow,
} from '../types/persistence'

export type KlIntelligenceRepositoryHandles = {
  subject: KlSubjectRow
  topic: KlTopicRow
  concept: KlConceptRow
  relation: KlRelationRow
  summary: KlSummaryRow
  graph_view: KlGraphViewRow
}

/**
 * Ownership físico do schema kl_intelligence.
 * Lifecycle organizacional = PR-INT-03 (adapters em intelligence/internal).
 * Lifecycle derivado Summary / Graph View = PR-INT-08.
 */
export const KL_INTELLIGENCE_REPOSITORY = {
  schema: 'kl_intelligence' as const,
  class: 'organizational-and-derived' as const,
  structures: KL_INTELLIGENCE_STRUCTURES,
  organizationalStructures: KL_INTELLIGENCE_ORG_STRUCTURES,
  derivedStructures: KL_INTELLIGENCE_DERIVED_STRUCTURES,
  phase: 'PR-INT-11' as const,
  operations: 'organizational-and-derived-lifecycle' as const,
  /** Nunca escreve verdade canônica de conteúdo. */
  writesCanonicalCore: false as const,
  /** Nunca escreve kl_search. */
  writesSearch: false as const,
  /** Nunca lê embedding / search_index (INT-05). */
  readsSearch: false as const,
  /** FK unidirecional: kl_intelligence → kl_core.workspace. */
  dependsOn: 'kl_core' as const,
  coreDependsOnIntelligence: false as const,
  searchDependsOnIntelligence: false as const,
  /** Outcomes / Signals / Rankings / Recommendation — sem tabela (INT-07). */
  persistsOutcomes: false as const,
  persistsSignals: false as const,
  persistsRecommendations: false as const,
  exposesPublicApi: false as const,
  exposesAsset: false as const,
  discardDerivedDoesNotDeleteOrgOrCore: true as const,
  uniqueActiveDerivedPerProjection: true as const,
  /** Contratos de lifecycle org. + derivados. */
  contracts: {
    subject: [
      'insertSubject',
      'findSubjectById',
      'updateSubject',
      'archiveSubject',
    ],
    topic: [
      'insertTopic',
      'findTopicById',
      'updateTopic',
      'archiveTopic',
      'mergeTopic',
    ],
    concept: [
      'insertConcept',
      'findConceptById',
      'updateConcept',
      'archiveConcept',
      'mergeConcept',
    ],
    relation: [
      'insertRelation',
      'findRelationById',
      'updateRelationSoft',
      'archiveRelation',
      'invalidateRelation',
    ],
    summary: [
      'insertPendingSummary',
      'markSummaryBuilt',
      'activateSummaryExclusive',
      'markSummaryObsolete',
    ],
    graph_view: [
      'insertPendingGraphView',
      'markGraphViewBuilt',
      'activateGraphViewExclusive',
      'markGraphViewObsolete',
    ],
  },
} as const

export const KL_INTELLIGENCE_REPOSITORY_CONTRACTS = {
  area: 'intelligence-repository',
  phase: 'PR-INT-11' as const,
  status: 'organizational-and-derived-lifecycle-contracts' as const,
  wired: true as const,
  organizational: true as const,
  derived: true as const,
} as const
