/**
 * knowledge_layer/intelligence/services/organizational-knowledge.service
 *
 * PR-INT-03: OrganizationalKnowledgeService — lifecycle organizacional.
 * Administra Subject / Topic / Concept / Relation em kl_intelligence.
 *
 * Sem interpretação · sem recommendation · sem Signals · sem Ranking · sem IA.
 * Não acessa Search Runtime. Não escreve kl_core / kl_search.
 */

import type {
  ConceptRecord,
  OrganizationalRepositoryPort,
  RelationEndpointType,
  RelationRecord,
  SubjectRecord,
  TopicRecord,
} from '../internal/organizational-repository.port'
import type { OrganizationalKnowledgeServicePort } from '../ports/organizational.port'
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
  KlRelationEndpointType,
  KlRelationView,
  KlSubjectView,
  KlTopicView,
  KlUpdateConceptInput,
  KlUpdateRelationInput,
  KlUpdateSubjectInput,
  KlUpdateTopicInput,
} from '../ports/public-types'
import {
  assetEndpointForbidden,
  masteryForbidden,
  orgInvalidInput,
  orgInvalidState,
  orgNotFound,
  ownershipViolation,
} from './errors'

export type OrganizationalKnowledgeServiceDeps = {
  repository: OrganizationalRepositoryPort
  /** Injetável para testes determinísticos. */
  createId?: () => string
}

const ALLOWED_ENDPOINTS = new Set<RelationEndpointType>([
  'subject',
  'topic',
  'concept',
  'document',
  'chunk',
  'collection',
])

const FORBIDDEN_MASTERY_KEYS = [
  'mastery',
  'student_progress',
  'preparation_index',
  'spaced_repetition',
  'mission_priority',
] as const

function defaultId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `org-${Date.now()}-${Math.random()}`
}

function toSubjectView(row: SubjectRecord): KlSubjectView {
  return {
    subject_id: row.subject_id,
    workspace_id: row.workspace_id,
    name: row.name,
    status: row.status,
    scope: row.scope,
  }
}

function toTopicView(row: TopicRecord): KlTopicView {
  return {
    topic_id: row.topic_id,
    subject_id: row.subject_id,
    name: row.name,
    status: row.status,
    scope: row.scope,
  }
}

function toConceptView(row: ConceptRecord): KlConceptView {
  return {
    concept_id: row.concept_id,
    workspace_id: row.workspace_id,
    name: row.name,
    status: row.status,
    scope: row.scope,
  }
}

function toRelationView(row: RelationRecord): KlRelationView {
  return {
    relation_id: row.relation_id,
    workspace_id: row.workspace_id,
    relation_type: row.relation_type,
    source_entity_type: row.source_entity_type,
    source_entity_id: row.source_entity_id,
    target_entity_type: row.target_entity_type,
    target_entity_id: row.target_entity_id,
    confidence: row.confidence,
    status: row.status,
    scope: row.scope,
  }
}

function isCurrentSubject(row: SubjectRecord): boolean {
  return row.status === 'active' && row.deleted_at === null
}

function isCurrentTopic(row: TopicRecord): boolean {
  return row.status === 'active' && row.deleted_at === null
}

function isCurrentConcept(row: ConceptRecord): boolean {
  return row.status === 'active' && row.deleted_at === null
}

function isCurrentRelation(row: RelationRecord): boolean {
  return row.status === 'active' && row.deleted_at === null
}

function assertNoMastery(
  operation: string,
  metadata: Record<string, unknown> | undefined,
) {
  if (!metadata) return
  for (const key of FORBIDDEN_MASTERY_KEYS) {
    if (Object.prototype.hasOwnProperty.call(metadata, key)) {
      masteryForbidden(operation)
    }
  }
}

function assertEndpoint(
  operation: string,
  type: string,
): asserts type is RelationEndpointType {
  if (type === 'asset') assetEndpointForbidden(operation)
  if (!ALLOWED_ENDPOINTS.has(type as RelationEndpointType)) {
    orgInvalidInput(operation, `endpoint type inválido: ${type}`)
  }
}

function assertActiveSubject(row: SubjectRecord) {
  if (!isCurrentSubject(row)) {
    orgInvalidState('Subject', row.subject_id, 'active', row.status)
  }
}

function assertActiveTopic(row: TopicRecord) {
  if (!isCurrentTopic(row)) {
    orgInvalidState('Topic', row.topic_id, 'active', row.status)
  }
}

function assertActiveConcept(row: ConceptRecord) {
  if (!isCurrentConcept(row)) {
    orgInvalidState('Concept', row.concept_id, 'active', row.status)
  }
}

function assertActiveRelation(row: RelationRecord) {
  if (!isCurrentRelation(row)) {
    orgInvalidState('Relation', row.relation_id, 'active', row.status)
  }
}

function confidenceChanged(
  current: number | null,
  next: number | null | undefined,
): boolean {
  if (next === undefined) return false
  return current !== next
}

export function createOrganizationalKnowledgeService(
  deps: OrganizationalKnowledgeServiceDeps,
): OrganizationalKnowledgeServicePort {
  const { repository } = deps
  const createId = deps.createId ?? defaultId

  async function createSubject(
    input: KlCreateSubjectInput,
  ): Promise<KlSubjectView> {
    if (!input.workspace_id) {
      orgInvalidInput('createSubject', 'workspace_id obrigatório')
    }
    if (!input.name?.trim()) {
      orgInvalidInput('createSubject', 'name obrigatório')
    }
    assertNoMastery('createSubject', input.metadata)

    const row = repository.insertSubject({
      subject_id: createId(),
      workspace_id: input.workspace_id,
      name: input.name.trim(),
      scope: input.scope ?? null,
      metadata: input.metadata,
    })
    return toSubjectView(row)
  }

  async function updateSubject(
    input: KlUpdateSubjectInput,
  ): Promise<KlSubjectView> {
    const current = repository.findSubjectById(input.subject_id)
    if (!current) orgNotFound('Subject', input.subject_id)
    assertActiveSubject(current)
    assertNoMastery('updateSubject', input.metadata)

    const row = repository.updateSubject(input.subject_id, {
      name: input.name?.trim(),
      scope: input.scope,
      metadata: input.metadata,
    })
    return toSubjectView(row)
  }

  async function archiveSubject(subjectId: string): Promise<KlSubjectView> {
    const current = repository.findSubjectById(subjectId)
    if (!current) orgNotFound('Subject', subjectId)
    if (current.status === 'archived') return toSubjectView(current)
    assertActiveSubject(current)
    return toSubjectView(repository.archiveSubject(subjectId))
  }

  async function resolveSubject(
    subjectId: string,
  ): Promise<KlSubjectView | null> {
    const row = repository.findSubjectById(subjectId)
    if (!row || !isCurrentSubject(row)) return null
    return toSubjectView(row)
  }

  async function createTopic(input: KlCreateTopicInput): Promise<KlTopicView> {
    if (!input.subject_id) {
      orgInvalidInput('createTopic', 'subject_id obrigatório')
    }
    if (!input.name?.trim()) {
      orgInvalidInput('createTopic', 'name obrigatório')
    }
    assertNoMastery('createTopic', input.metadata)

    const subject = repository.findSubjectById(input.subject_id)
    if (!subject) orgNotFound('Subject', input.subject_id)
    if (!isCurrentSubject(subject)) {
      ownershipViolation(
        'createTopic',
        `Subject ${input.subject_id} não está active`,
      )
    }

    const row = repository.insertTopic({
      topic_id: createId(),
      subject_id: input.subject_id,
      name: input.name.trim(),
      scope: input.scope ?? null,
      metadata: input.metadata,
    })
    return toTopicView(row)
  }

  async function updateTopic(input: KlUpdateTopicInput): Promise<KlTopicView> {
    const current = repository.findTopicById(input.topic_id)
    if (!current) orgNotFound('Topic', input.topic_id)
    assertActiveTopic(current)
    assertNoMastery('updateTopic', input.metadata)

    const row = repository.updateTopic(input.topic_id, {
      name: input.name?.trim(),
      scope: input.scope,
      metadata: input.metadata,
    })
    return toTopicView(row)
  }

  async function archiveTopic(topicId: string): Promise<KlTopicView> {
    const current = repository.findTopicById(topicId)
    if (!current) orgNotFound('Topic', topicId)
    if (current.status === 'archived') return toTopicView(current)
    if (current.status !== 'active' && current.status !== 'merged') {
      orgInvalidState('Topic', topicId, 'active|merged', current.status)
    }
    return toTopicView(repository.archiveTopic(topicId))
  }

  async function obsoleteTopic(
    input: KlObsoleteTopicInput,
  ): Promise<KlTopicView> {
    if (!input.into_topic_id) {
      orgInvalidInput('obsoleteTopic', 'into_topic_id obrigatório para merge')
    }
    if (input.topic_id === input.into_topic_id) {
      orgInvalidInput('obsoleteTopic', 'não pode merge em si mesmo')
    }

    const current = repository.findTopicById(input.topic_id)
    if (!current) orgNotFound('Topic', input.topic_id)
    assertActiveTopic(current)

    const target = repository.findTopicById(input.into_topic_id)
    if (!target) orgNotFound('Topic', input.into_topic_id)
    if (!isCurrentTopic(target)) {
      ownershipViolation(
        'obsoleteTopic',
        `Topic alvo ${input.into_topic_id} não está active`,
      )
    }
    if (target.subject_id !== current.subject_id) {
      ownershipViolation(
        'obsoleteTopic',
        'merge de Topic exige mesmo Subject pai',
      )
    }

    return toTopicView(
      repository.mergeTopic(input.topic_id, input.into_topic_id),
    )
  }

  async function resolveTopic(topicId: string): Promise<KlTopicView | null> {
    const row = repository.findTopicById(topicId)
    if (!row || !isCurrentTopic(row)) return null
    return toTopicView(row)
  }

  async function createConcept(
    input: KlCreateConceptInput,
  ): Promise<KlConceptView> {
    if (!input.workspace_id) {
      orgInvalidInput('createConcept', 'workspace_id obrigatório')
    }
    if (!input.name?.trim()) {
      orgInvalidInput('createConcept', 'name obrigatório')
    }
    assertNoMastery('createConcept', input.metadata)

    const row = repository.insertConcept({
      concept_id: createId(),
      workspace_id: input.workspace_id,
      name: input.name.trim(),
      scope: input.scope ?? null,
      metadata: input.metadata,
    })
    return toConceptView(row)
  }

  async function updateConcept(
    input: KlUpdateConceptInput,
  ): Promise<KlConceptView> {
    const current = repository.findConceptById(input.concept_id)
    if (!current) orgNotFound('Concept', input.concept_id)
    assertActiveConcept(current)
    assertNoMastery('updateConcept', input.metadata)

    const row = repository.updateConcept(input.concept_id, {
      name: input.name?.trim(),
      scope: input.scope,
      metadata: input.metadata,
    })
    return toConceptView(row)
  }

  async function archiveConcept(conceptId: string): Promise<KlConceptView> {
    const current = repository.findConceptById(conceptId)
    if (!current) orgNotFound('Concept', conceptId)
    if (current.status === 'archived') return toConceptView(current)
    if (current.status !== 'active' && current.status !== 'merged') {
      orgInvalidState('Concept', conceptId, 'active|merged', current.status)
    }
    return toConceptView(repository.archiveConcept(conceptId))
  }

  async function obsoleteConcept(
    input: KlObsoleteConceptInput,
  ): Promise<KlConceptView> {
    if (!input.into_concept_id) {
      orgInvalidInput(
        'obsoleteConcept',
        'into_concept_id obrigatório para merge',
      )
    }
    if (input.concept_id === input.into_concept_id) {
      orgInvalidInput('obsoleteConcept', 'não pode merge em si mesmo')
    }

    const current = repository.findConceptById(input.concept_id)
    if (!current) orgNotFound('Concept', input.concept_id)
    assertActiveConcept(current)

    const target = repository.findConceptById(input.into_concept_id)
    if (!target) orgNotFound('Concept', input.into_concept_id)
    if (!isCurrentConcept(target)) {
      ownershipViolation(
        'obsoleteConcept',
        `Concept alvo ${input.into_concept_id} não está active`,
      )
    }
    if (target.workspace_id !== current.workspace_id) {
      ownershipViolation(
        'obsoleteConcept',
        'merge de Concept exige mesmo workspace',
      )
    }

    return toConceptView(
      repository.mergeConcept(input.concept_id, input.into_concept_id),
    )
  }

  async function resolveConcept(
    conceptId: string,
  ): Promise<KlConceptView | null> {
    const row = repository.findConceptById(conceptId)
    if (!row || !isCurrentConcept(row)) return null
    return toConceptView(row)
  }

  async function createRelation(
    input: KlCreateRelationInput,
  ): Promise<KlRelationView> {
    if (!input.workspace_id) {
      orgInvalidInput('createRelation', 'workspace_id obrigatório')
    }
    if (!input.relation_type?.trim()) {
      orgInvalidInput('createRelation', 'relation_type obrigatório')
    }
    if (!input.source_entity_id || !input.target_entity_id) {
      orgInvalidInput('createRelation', 'endpoints obrigatórios')
    }
    assertEndpoint('createRelation', input.source_entity_type)
    assertEndpoint('createRelation', input.target_entity_type)
    assertNoMastery('createRelation', input.metadata)

    if (
      input.confidence !== undefined &&
      input.confidence !== null &&
      (input.confidence < 0 || input.confidence > 1)
    ) {
      orgInvalidInput('createRelation', 'confidence deve estar em [0, 1]')
    }

    const row = repository.insertRelation({
      relation_id: createId(),
      workspace_id: input.workspace_id,
      relation_type: input.relation_type.trim(),
      source_entity_type: input.source_entity_type,
      source_entity_id: input.source_entity_id,
      target_entity_type: input.target_entity_type,
      target_entity_id: input.target_entity_id,
      confidence: input.confidence ?? null,
      scope: input.scope ?? null,
      metadata: input.metadata,
    })
    return toRelationView(row)
  }

  async function updateRelation(
    input: KlUpdateRelationInput,
  ): Promise<KlRelationView> {
    const current = repository.findRelationById(input.relation_id)
    if (!current) orgNotFound('Relation', input.relation_id)
    assertActiveRelation(current)
    assertNoMastery('updateRelation', input.metadata)

    const nextSourceType =
      input.source_entity_type ?? current.source_entity_type
    const nextTargetType =
      input.target_entity_type ?? current.target_entity_type
    assertEndpoint('updateRelation', nextSourceType)
    assertEndpoint('updateRelation', nextTargetType)

    const structuralChange =
      (input.relation_type !== undefined &&
        input.relation_type.trim() !== current.relation_type) ||
      confidenceChanged(current.confidence, input.confidence) ||
      (input.source_entity_type !== undefined &&
        input.source_entity_type !== current.source_entity_type) ||
      (input.source_entity_id !== undefined &&
        input.source_entity_id !== current.source_entity_id) ||
      (input.target_entity_type !== undefined &&
        input.target_entity_type !== current.target_entity_type) ||
      (input.target_entity_id !== undefined &&
        input.target_entity_id !== current.target_entity_id)

    if (!structuralChange) {
      const row = repository.updateRelationSoft(input.relation_id, {
        scope: input.scope,
        metadata: input.metadata,
      })
      return toRelationView(row)
    }

    // Append-only: invalida fato anterior e cria novo (KL-03.3 / Entity Catalog).
    repository.invalidateRelation(input.relation_id)
    const created = repository.insertRelation({
      relation_id: createId(),
      workspace_id: current.workspace_id,
      relation_type:
        input.relation_type !== undefined
          ? input.relation_type.trim()
          : current.relation_type,
      source_entity_type: nextSourceType as KlRelationEndpointType,
      source_entity_id: input.source_entity_id ?? current.source_entity_id,
      target_entity_type: nextTargetType as KlRelationEndpointType,
      target_entity_id: input.target_entity_id ?? current.target_entity_id,
      confidence:
        input.confidence !== undefined ? input.confidence : current.confidence,
      scope: input.scope !== undefined ? input.scope : current.scope,
      metadata: {
        ...current.metadata,
        ...(input.metadata ?? {}),
        superseded_relation_id: current.relation_id,
      },
    })
    return toRelationView(created)
  }

  async function archiveRelation(relationId: string): Promise<KlRelationView> {
    const current = repository.findRelationById(relationId)
    if (!current) orgNotFound('Relation', relationId)
    if (current.status === 'archived') return toRelationView(current)
    return toRelationView(repository.archiveRelation(relationId))
  }

  async function obsoleteRelation(
    relationId: string,
  ): Promise<KlRelationView> {
    const current = repository.findRelationById(relationId)
    if (!current) orgNotFound('Relation', relationId)
    if (current.status === 'invalidated') return toRelationView(current)
    if (current.status === 'archived') {
      orgInvalidState('Relation', relationId, 'active', current.status)
    }
    assertActiveRelation(current)
    return toRelationView(repository.invalidateRelation(relationId))
  }

  async function resolveRelation(
    relationId: string,
  ): Promise<KlRelationView | null> {
    const row = repository.findRelationById(relationId)
    if (!row || !isCurrentRelation(row)) return null
    return toRelationView(row)
  }

  async function resolveCurrent(
    ref: KlOrganizationalRef,
  ): Promise<KlOrganizationalCurrentView | null> {
    switch (ref.kind) {
      case 'subject': {
        const view = await resolveSubject(ref.id)
        return view ? { kind: 'subject', view } : null
      }
      case 'topic': {
        const view = await resolveTopic(ref.id)
        return view ? { kind: 'topic', view } : null
      }
      case 'concept': {
        const view = await resolveConcept(ref.id)
        return view ? { kind: 'concept', view } : null
      }
      case 'relation': {
        const view = await resolveRelation(ref.id)
        return view ? { kind: 'relation', view } : null
      }
      default:
        orgInvalidInput('resolveCurrent', `kind desconhecido: ${ref.kind}`)
    }
  }

  return {
    createSubject,
    updateSubject,
    archiveSubject,
    obsoleteSubject: archiveSubject,
    resolveSubject,

    createTopic,
    updateTopic,
    archiveTopic,
    obsoleteTopic,
    resolveTopic,

    createConcept,
    updateConcept,
    archiveConcept,
    obsoleteConcept,
    resolveConcept,

    createRelation,
    updateRelation,
    archiveRelation,
    obsoleteRelation,
    resolveRelation,

    resolveCurrent,
  }
}
