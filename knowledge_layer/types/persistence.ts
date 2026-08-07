/**
 * knowledge_layer/types/persistence — tipos estruturais da planta física.
 *
 * PR-KL-02: kl_core / kl_processing (KL-03.3).
 * PR-SR-02: kl_search embedding / search_index (KL-03.3 §7.7–7.8).
 * PR-INT-02: kl_intelligence subject/topic/concept/relation/summary/graph_view.
 *
 * Espelham a planta física. Sem regras de domínio, sem queries, sem ORM.
 */

export type KlPublicationStateDocument =
  | 'draft'
  | 'processing'
  | 'ready'
  | 'deprecated'
  | 'deleted'

export type KlPublicationStateVersion =
  | 'draft'
  | 'processing'
  | 'ready'
  | 'superseded'
  | 'deprecated'

export type KlWorkspaceStatus = 'active' | 'suspended' | 'archived'
export type KlSourceStatus = 'active' | 'discontinued'
export type KlAssetStatus = 'received' | 'in_use' | 'retained' | 'purged'
export type KlIngestionJobState =
  | 'started'
  | 'processing'
  | 'succeeded'
  | 'failed'

/** Estado operacional de derivado de recuperação (KL-SR-01 §5 / §6). */
export type KlDerivedArtifactStatus = 'pending' | 'active' | 'obsolete'

export type KlSearchIndexViewType = 'lexical' | 'filtered' | 'structural'

/** Registro canônico — kl_core.workspace */
export type KlWorkspaceRow = {
  workspace_id: string
  name: string
  status: KlWorkspaceStatus
  scope: string | null
  metadata: Record<string, unknown>
  created_at: string
  updated_at: string
  deleted_at: string | null
}

/** Registro canônico — kl_core.source */
export type KlSourceRow = {
  source_id: string
  workspace_id: string
  source_type: string
  confidence: number | null
  usage_policy: Record<string, unknown>
  status: KlSourceStatus
  provenance_metadata: Record<string, unknown>
  created_at: string
  updated_at: string
  deleted_at: string | null
}

/** Registro canônico — kl_core.document */
export type KlDocumentRow = {
  document_id: string
  workspace_id: string
  source_id: string
  current_version_id: string | null
  title: string
  document_type: string
  scope: string | null
  publication_state: KlPublicationStateDocument
  metadata: Record<string, unknown>
  created_at: string
  updated_at: string
  deleted_at: string | null
}

/** Registro canônico — kl_core.version */
export type KlVersionRow = {
  version_id: string
  document_id: string
  version_number: number
  publication_state: KlPublicationStateVersion
  content_hash: string | null
  metadata: Record<string, unknown>
  created_at: string
  updated_at: string
}

/** Registro canônico — kl_core.chunk */
export type KlChunkRow = {
  chunk_id: string
  version_id: string
  content: string
  position: number
  metadata: Record<string, unknown>
  created_at: string
}

/** Registro canônico interno — kl_core.asset (nunca superfície). */
export type KlAssetRow = {
  asset_id: string
  document_id: string
  version_id: string | null
  asset_type: string
  status: KlAssetStatus
  storage_ref: string | null
  metadata: Record<string, unknown>
  created_at: string
  updated_at: string
}

/** Registro operacional — kl_processing.ingestion_job */
export type KlIngestionJobRow = {
  ingestion_job_id: string
  version_id: string
  document_id: string
  source_id: string
  asset_id: string | null
  job_state: KlIngestionJobState
  failure_reason: string | null
  correlation_id: string | null
  started_at: string
  finished_at: string | null
  created_at: string
  updated_at: string
}

/**
 * Registro derivado — kl_search.embedding.
 * Sem payload vetorial nesta PR (estrutura / identidade / estado / metadados).
 */
export type KlEmbeddingRow = {
  embedding_id: string
  chunk_id: string
  semantic_space: string | null
  model_ref: string | null
  status: KlDerivedArtifactStatus
  metadata: Record<string, unknown>
  created_at: string
  updated_at: string
}

/**
 * Registro derivado — kl_search.search_index.
 * Sem payload de projeção/ranking nesta PR.
 */
export type KlSearchIndexRow = {
  search_index_id: string
  workspace_id: string
  scope: string | null
  version_id: string
  document_id: string
  chunk_id: string | null
  view_type: KlSearchIndexViewType
  index_generation: string | null
  status: KlDerivedArtifactStatus
  metadata: Record<string, unknown>
  created_at: string
  updated_at: string
}

/** Estado de fato organizacional Intelligence (soft lifecycle). */
export type KlOrganizationalStatus = 'active' | 'archived' | 'merged' | 'invalidated'

/** Estado de derivado Intelligence (Summary). */
export type KlIntelligenceSummaryStatus =
  | 'pending'
  | 'active'
  | 'superseded'
  | 'archived'
  | 'obsolete'

/** Endpoint tipado de Relation (nunca asset). */
export type KlRelationEntityType =
  | 'subject'
  | 'topic'
  | 'concept'
  | 'document'
  | 'chunk'
  | 'collection'

/** Registro canônico organizacional — kl_intelligence.subject */
export type KlSubjectRow = {
  subject_id: string
  workspace_id: string
  name: string
  status: Extract<KlOrganizationalStatus, 'active' | 'archived'>
  scope: string | null
  metadata: Record<string, unknown>
  created_at: string
  updated_at: string
  deleted_at: string | null
}

/** Registro canônico organizacional — kl_intelligence.topic */
export type KlTopicRow = {
  topic_id: string
  subject_id: string
  name: string
  status: Extract<KlOrganizationalStatus, 'active' | 'merged' | 'archived'>
  scope: string | null
  metadata: Record<string, unknown>
  created_at: string
  updated_at: string
  deleted_at: string | null
}

/** Registro canônico organizacional — kl_intelligence.concept */
export type KlConceptRow = {
  concept_id: string
  workspace_id: string
  name: string
  status: Extract<KlOrganizationalStatus, 'active' | 'merged' | 'archived'>
  scope: string | null
  metadata: Record<string, unknown>
  created_at: string
  updated_at: string
  deleted_at: string | null
}

/** Registro canônico organizacional — kl_intelligence.relation */
export type KlRelationRow = {
  relation_id: string
  workspace_id: string
  relation_type: string
  source_entity_type: KlRelationEntityType
  source_entity_id: string
  target_entity_type: KlRelationEntityType
  target_entity_id: string
  confidence: number | null
  status: Extract<KlOrganizationalStatus, 'active' | 'invalidated' | 'archived'>
  scope: string | null
  metadata: Record<string, unknown>
  created_at: string
  updated_at: string
  deleted_at: string | null
}

/**
 * Registro derivado — kl_intelligence.summary.
 * Sem texto sintético / IA nesta PR (estrutura / âncoras / estado).
 */
export type KlSummaryRow = {
  summary_id: string
  workspace_id: string
  scope: string | null
  generation: string | null
  status: KlIntelligenceSummaryStatus
  citation_anchor_ids: string[]
  metadata: Record<string, unknown>
  created_at: string
  updated_at: string
}

/**
 * Registro derivado — kl_intelligence.graph_view.
 * Sem payload de projeção nesta PR.
 */
export type KlGraphViewRow = {
  graph_view_id: string
  workspace_id: string
  scope: string | null
  generation: string | null
  status: KlDerivedArtifactStatus
  metadata: Record<string, unknown>
  created_at: string
  updated_at: string
}
