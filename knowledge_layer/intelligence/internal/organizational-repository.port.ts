/**
 * knowledge_layer/intelligence/internal/organizational-repository.port
 *
 * PR-INT-03: ports internos OrganizationalWrite / OrganizationalRead
 * para Subject / Topic / Concept / Relation em kl_intelligence.
 *
 * Intelligence depende deste port — nunca importa repositories/ nem
 * escreve kl_core / kl_search. Sem SQL neste módulo (adapter in-memory).
 * Sem Summary / Graph View — ownership em derived-repository.port (PR-INT-08).
 */

export type SubjectLifecycleStatus = 'active' | 'archived'
export type TopicLifecycleStatus = 'active' | 'merged' | 'archived'
export type ConceptLifecycleStatus = 'active' | 'merged' | 'archived'
export type RelationLifecycleStatus = 'active' | 'invalidated' | 'archived'

export type RelationEndpointType =
  | 'subject'
  | 'topic'
  | 'concept'
  | 'document'
  | 'chunk'
  | 'collection'

/** Registro interno — espelha identidade/estado de kl_intelligence.subject. */
export type SubjectRecord = {
  subject_id: string
  workspace_id: string
  name: string
  status: SubjectLifecycleStatus
  scope: string | null
  metadata: Record<string, unknown>
  created_at: string
  updated_at: string
  deleted_at: string | null
}

/** Registro interno — espelha identidade/estado de kl_intelligence.topic. */
export type TopicRecord = {
  topic_id: string
  subject_id: string
  name: string
  status: TopicLifecycleStatus
  scope: string | null
  metadata: Record<string, unknown>
  created_at: string
  updated_at: string
  deleted_at: string | null
}

/** Registro interno — espelha identidade/estado de kl_intelligence.concept. */
export type ConceptRecord = {
  concept_id: string
  workspace_id: string
  name: string
  status: ConceptLifecycleStatus
  scope: string | null
  metadata: Record<string, unknown>
  created_at: string
  updated_at: string
  deleted_at: string | null
}

/** Registro interno — espelha identidade/estado de kl_intelligence.relation. */
export type RelationRecord = {
  relation_id: string
  workspace_id: string
  relation_type: string
  source_entity_type: RelationEndpointType
  source_entity_id: string
  target_entity_type: RelationEndpointType
  target_entity_id: string
  confidence: number | null
  status: RelationLifecycleStatus
  scope: string | null
  metadata: Record<string, unknown>
  created_at: string
  updated_at: string
  deleted_at: string | null
}

export type InsertSubjectInput = {
  subject_id: string
  workspace_id: string
  name: string
  scope?: string | null
  metadata?: Record<string, unknown>
}

export type InsertTopicInput = {
  topic_id: string
  subject_id: string
  name: string
  scope?: string | null
  metadata?: Record<string, unknown>
}

export type InsertConceptInput = {
  concept_id: string
  workspace_id: string
  name: string
  scope?: string | null
  metadata?: Record<string, unknown>
}

export type InsertRelationInput = {
  relation_id: string
  workspace_id: string
  relation_type: string
  source_entity_type: RelationEndpointType
  source_entity_id: string
  target_entity_type: RelationEndpointType
  target_entity_id: string
  confidence?: number | null
  scope?: string | null
  metadata?: Record<string, unknown>
}

export type OrganizationalAttrPatch = {
  name?: string
  scope?: string | null
  metadata?: Record<string, unknown>
}

export type RelationSoftPatch = {
  scope?: string | null
  metadata?: Record<string, unknown>
}

/**
 * Port de persistência organizacional (Write + Read).
 * Satisfaz OrganizationalWritePort + OrganizationalReadPort (KL-INT-01 §7.3).
 * Sem Summary / Graph View.
 */
export type OrganizationalRepositoryPort = {
  insertSubject(input: InsertSubjectInput): SubjectRecord
  findSubjectById(subject_id: string): SubjectRecord | null
  updateSubject(subject_id: string, patch: OrganizationalAttrPatch): SubjectRecord
  archiveSubject(subject_id: string): SubjectRecord

  insertTopic(input: InsertTopicInput): TopicRecord
  findTopicById(topic_id: string): TopicRecord | null
  updateTopic(topic_id: string, patch: OrganizationalAttrPatch): TopicRecord
  archiveTopic(topic_id: string): TopicRecord
  mergeTopic(topic_id: string, into_topic_id: string): TopicRecord

  insertConcept(input: InsertConceptInput): ConceptRecord
  findConceptById(concept_id: string): ConceptRecord | null
  updateConcept(concept_id: string, patch: OrganizationalAttrPatch): ConceptRecord
  archiveConcept(concept_id: string): ConceptRecord
  mergeConcept(concept_id: string, into_concept_id: string): ConceptRecord

  insertRelation(input: InsertRelationInput): RelationRecord
  findRelationById(relation_id: string): RelationRecord | null
  updateRelationSoft(relation_id: string, patch: RelationSoftPatch): RelationRecord
  archiveRelation(relation_id: string): RelationRecord
  /** Invalidação tipada — preserva linha (append-only de fatos). */
  invalidateRelation(relation_id: string): RelationRecord
  listRelationsByWorkspace(workspace_id: string): RelationRecord[]
}

/** Subconjunto Write — CRUD organizacional. */
export type OrganizationalWritePort = Pick<
  OrganizationalRepositoryPort,
  | 'insertSubject'
  | 'updateSubject'
  | 'archiveSubject'
  | 'insertTopic'
  | 'updateTopic'
  | 'archiveTopic'
  | 'mergeTopic'
  | 'insertConcept'
  | 'updateConcept'
  | 'archiveConcept'
  | 'mergeConcept'
  | 'insertRelation'
  | 'updateRelationSoft'
  | 'archiveRelation'
  | 'invalidateRelation'
>

/** Subconjunto Read — resolução de fatos org. */
export type OrganizationalReadPort = Pick<
  OrganizationalRepositoryPort,
  | 'findSubjectById'
  | 'findTopicById'
  | 'findConceptById'
  | 'findRelationById'
  | 'listRelationsByWorkspace'
>

function nowIso(): string {
  return new Date().toISOString()
}

function cloneMeta(metadata: Record<string, unknown>): Record<string, unknown> {
  return { ...metadata }
}

/**
 * Adapter in-memory de kl_intelligence org. facts — sem SQL, sem kl_core write,
 * sem kl_search, sem Summary/Graph.
 */
export function createInMemoryOrganizationalRepository(): OrganizationalRepositoryPort {
  const subjects = new Map<string, SubjectRecord>()
  const topics = new Map<string, TopicRecord>()
  const concepts = new Map<string, ConceptRecord>()
  const relations = new Map<string, RelationRecord>()

  function requireSubject(subject_id: string): SubjectRecord {
    const row = subjects.get(subject_id)
    if (!row) throw new Error(`Subject not found: ${subject_id}`)
    return row
  }

  function requireTopic(topic_id: string): TopicRecord {
    const row = topics.get(topic_id)
    if (!row) throw new Error(`Topic not found: ${topic_id}`)
    return row
  }

  function requireConcept(concept_id: string): ConceptRecord {
    const row = concepts.get(concept_id)
    if (!row) throw new Error(`Concept not found: ${concept_id}`)
    return row
  }

  function requireRelation(relation_id: string): RelationRecord {
    const row = relations.get(relation_id)
    if (!row) throw new Error(`Relation not found: ${relation_id}`)
    return row
  }

  return {
    insertSubject(input) {
      const ts = nowIso()
      const row: SubjectRecord = {
        subject_id: input.subject_id,
        workspace_id: input.workspace_id,
        name: input.name,
        status: 'active',
        scope: input.scope ?? null,
        metadata: cloneMeta(input.metadata ?? {}),
        created_at: ts,
        updated_at: ts,
        deleted_at: null,
      }
      subjects.set(row.subject_id, row)
      return { ...row, metadata: cloneMeta(row.metadata) }
    },

    findSubjectById(subject_id) {
      const row = subjects.get(subject_id)
      return row ? { ...row, metadata: cloneMeta(row.metadata) } : null
    },

    updateSubject(subject_id, patch) {
      const row = requireSubject(subject_id)
      const updated: SubjectRecord = {
        ...row,
        name: patch.name ?? row.name,
        scope: patch.scope !== undefined ? patch.scope : row.scope,
        metadata:
          patch.metadata !== undefined
            ? cloneMeta(patch.metadata)
            : cloneMeta(row.metadata),
        updated_at: nowIso(),
      }
      subjects.set(subject_id, updated)
      return { ...updated, metadata: cloneMeta(updated.metadata) }
    },

    archiveSubject(subject_id) {
      const row = requireSubject(subject_id)
      const ts = nowIso()
      const updated: SubjectRecord = {
        ...row,
        status: 'archived',
        deleted_at: row.deleted_at ?? ts,
        updated_at: ts,
      }
      subjects.set(subject_id, updated)
      return { ...updated, metadata: cloneMeta(updated.metadata) }
    },

    insertTopic(input) {
      if (!subjects.has(input.subject_id)) {
        throw new Error(`Subject not found: ${input.subject_id}`)
      }
      const ts = nowIso()
      const row: TopicRecord = {
        topic_id: input.topic_id,
        subject_id: input.subject_id,
        name: input.name,
        status: 'active',
        scope: input.scope ?? null,
        metadata: cloneMeta(input.metadata ?? {}),
        created_at: ts,
        updated_at: ts,
        deleted_at: null,
      }
      topics.set(row.topic_id, row)
      return { ...row, metadata: cloneMeta(row.metadata) }
    },

    findTopicById(topic_id) {
      const row = topics.get(topic_id)
      return row ? { ...row, metadata: cloneMeta(row.metadata) } : null
    },

    updateTopic(topic_id, patch) {
      const row = requireTopic(topic_id)
      const updated: TopicRecord = {
        ...row,
        name: patch.name ?? row.name,
        scope: patch.scope !== undefined ? patch.scope : row.scope,
        metadata:
          patch.metadata !== undefined
            ? cloneMeta(patch.metadata)
            : cloneMeta(row.metadata),
        updated_at: nowIso(),
      }
      topics.set(topic_id, updated)
      return { ...updated, metadata: cloneMeta(updated.metadata) }
    },

    archiveTopic(topic_id) {
      const row = requireTopic(topic_id)
      const ts = nowIso()
      const updated: TopicRecord = {
        ...row,
        status: 'archived',
        deleted_at: row.deleted_at ?? ts,
        updated_at: ts,
      }
      topics.set(topic_id, updated)
      return { ...updated, metadata: cloneMeta(updated.metadata) }
    },

    mergeTopic(topic_id, into_topic_id) {
      const row = requireTopic(topic_id)
      requireTopic(into_topic_id)
      const updated: TopicRecord = {
        ...row,
        status: 'merged',
        metadata: {
          ...cloneMeta(row.metadata),
          merged_into_topic_id: into_topic_id,
        },
        updated_at: nowIso(),
      }
      topics.set(topic_id, updated)
      return { ...updated, metadata: cloneMeta(updated.metadata) }
    },

    insertConcept(input) {
      const ts = nowIso()
      const row: ConceptRecord = {
        concept_id: input.concept_id,
        workspace_id: input.workspace_id,
        name: input.name,
        status: 'active',
        scope: input.scope ?? null,
        metadata: cloneMeta(input.metadata ?? {}),
        created_at: ts,
        updated_at: ts,
        deleted_at: null,
      }
      concepts.set(row.concept_id, row)
      return { ...row, metadata: cloneMeta(row.metadata) }
    },

    findConceptById(concept_id) {
      const row = concepts.get(concept_id)
      return row ? { ...row, metadata: cloneMeta(row.metadata) } : null
    },

    updateConcept(concept_id, patch) {
      const row = requireConcept(concept_id)
      const updated: ConceptRecord = {
        ...row,
        name: patch.name ?? row.name,
        scope: patch.scope !== undefined ? patch.scope : row.scope,
        metadata:
          patch.metadata !== undefined
            ? cloneMeta(patch.metadata)
            : cloneMeta(row.metadata),
        updated_at: nowIso(),
      }
      concepts.set(concept_id, updated)
      return { ...updated, metadata: cloneMeta(updated.metadata) }
    },

    archiveConcept(concept_id) {
      const row = requireConcept(concept_id)
      const ts = nowIso()
      const updated: ConceptRecord = {
        ...row,
        status: 'archived',
        deleted_at: row.deleted_at ?? ts,
        updated_at: ts,
      }
      concepts.set(concept_id, updated)
      return { ...updated, metadata: cloneMeta(updated.metadata) }
    },

    mergeConcept(concept_id, into_concept_id) {
      const row = requireConcept(concept_id)
      requireConcept(into_concept_id)
      const updated: ConceptRecord = {
        ...row,
        status: 'merged',
        metadata: {
          ...cloneMeta(row.metadata),
          merged_into_concept_id: into_concept_id,
        },
        updated_at: nowIso(),
      }
      concepts.set(concept_id, updated)
      return { ...updated, metadata: cloneMeta(updated.metadata) }
    },

    insertRelation(input) {
      const ts = nowIso()
      const row: RelationRecord = {
        relation_id: input.relation_id,
        workspace_id: input.workspace_id,
        relation_type: input.relation_type,
        source_entity_type: input.source_entity_type,
        source_entity_id: input.source_entity_id,
        target_entity_type: input.target_entity_type,
        target_entity_id: input.target_entity_id,
        confidence: input.confidence ?? null,
        status: 'active',
        scope: input.scope ?? null,
        metadata: cloneMeta(input.metadata ?? {}),
        created_at: ts,
        updated_at: ts,
        deleted_at: null,
      }
      relations.set(row.relation_id, row)
      return { ...row, metadata: cloneMeta(row.metadata) }
    },

    findRelationById(relation_id) {
      const row = relations.get(relation_id)
      return row ? { ...row, metadata: cloneMeta(row.metadata) } : null
    },

    updateRelationSoft(relation_id, patch) {
      const row = requireRelation(relation_id)
      const updated: RelationRecord = {
        ...row,
        scope: patch.scope !== undefined ? patch.scope : row.scope,
        metadata:
          patch.metadata !== undefined
            ? cloneMeta(patch.metadata)
            : cloneMeta(row.metadata),
        updated_at: nowIso(),
      }
      relations.set(relation_id, updated)
      return { ...updated, metadata: cloneMeta(updated.metadata) }
    },

    archiveRelation(relation_id) {
      const row = requireRelation(relation_id)
      const ts = nowIso()
      const updated: RelationRecord = {
        ...row,
        status: 'archived',
        deleted_at: row.deleted_at ?? ts,
        updated_at: ts,
      }
      relations.set(relation_id, updated)
      return { ...updated, metadata: cloneMeta(updated.metadata) }
    },

    invalidateRelation(relation_id) {
      const row = requireRelation(relation_id)
      const updated: RelationRecord = {
        ...row,
        status: 'invalidated',
        updated_at: nowIso(),
      }
      relations.set(relation_id, updated)
      return { ...updated, metadata: cloneMeta(updated.metadata) }
    },

    listRelationsByWorkspace(workspace_id) {
      return [...relations.values()]
        .filter((r) => r.workspace_id === workspace_id)
        .map((r) => ({ ...r, metadata: cloneMeta(r.metadata) }))
        .sort((a, b) => a.created_at.localeCompare(b.created_at))
    },
  }
}
