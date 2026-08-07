/**
 * knowledge_layer/intelligence/ports/organizational.port
 *
 * PR-INT-03: OrganizationalKnowledgeService — lifecycle organizacional.
 * Sem interpretação, recommendation, Signals, Ranking ou IA.
 */

import type {
  KlConceptView,
  KlCreateConceptInput,
  KlCreateRelationInput,
  KlCreateSubjectInput,
  KlCreateTopicInput,
  KlObsoleteConceptInput,
  KlObsoleteTopicInput,
  KlOrganizationalCurrentView,
  KlOrganizationalRef,
  KlRelationView,
  KlSubjectView,
  KlTopicView,
  KlUpdateConceptInput,
  KlUpdateRelationInput,
  KlUpdateSubjectInput,
  KlUpdateTopicInput,
} from './public-types'

export type OrganizationalKnowledgeServicePort = {
  // ── Subject ──────────────────────────────────────────────────────────────
  createSubject(input: KlCreateSubjectInput): Promise<KlSubjectView>
  updateSubject(input: KlUpdateSubjectInput): Promise<KlSubjectView>
  archiveSubject(subjectId: string): Promise<KlSubjectView>
  /** Subject: obsolete ≡ archive (DDL só active|archived). */
  obsoleteSubject(subjectId: string): Promise<KlSubjectView>
  resolveSubject(subjectId: string): Promise<KlSubjectView | null>

  // ── Topic ────────────────────────────────────────────────────────────────
  createTopic(input: KlCreateTopicInput): Promise<KlTopicView>
  updateTopic(input: KlUpdateTopicInput): Promise<KlTopicView>
  archiveTopic(topicId: string): Promise<KlTopicView>
  /** Topic: obsolete = merge into target ativo. */
  obsoleteTopic(input: KlObsoleteTopicInput): Promise<KlTopicView>
  resolveTopic(topicId: string): Promise<KlTopicView | null>

  // ── Concept ──────────────────────────────────────────────────────────────
  createConcept(input: KlCreateConceptInput): Promise<KlConceptView>
  updateConcept(input: KlUpdateConceptInput): Promise<KlConceptView>
  archiveConcept(conceptId: string): Promise<KlConceptView>
  /** Concept: obsolete = merge into target ativo. */
  obsoleteConcept(input: KlObsoleteConceptInput): Promise<KlConceptView>
  resolveConcept(conceptId: string): Promise<KlConceptView | null>

  // ── Relation ─────────────────────────────────────────────────────────────
  createRelation(input: KlCreateRelationInput): Promise<KlRelationView>
  /**
   * Soft update (scope/metadata) ou invalidate+recreate
   * quando type/confidence/endpoints mudam (append-only).
   */
  updateRelation(input: KlUpdateRelationInput): Promise<KlRelationView>
  archiveRelation(relationId: string): Promise<KlRelationView>
  /** Relation: obsolete = invalidate (preserva fato histórico). */
  obsoleteRelation(relationId: string): Promise<KlRelationView>
  resolveRelation(relationId: string): Promise<KlRelationView | null>

  /**
   * Resolve o fato organizacional atual (status active, sem deleted_at).
   * Retorna null se arquivado / merged / invalidated / inexistente.
   */
  resolveCurrent(
    ref: KlOrganizationalRef,
  ): Promise<KlOrganizationalCurrentView | null>
}
