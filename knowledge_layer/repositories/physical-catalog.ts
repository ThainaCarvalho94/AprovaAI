/**
 * knowledge_layer/repositories/physical-catalog — catálogo físico declarativo.
 *
 * PR-KL-02: ownership canônico vs operacional (KL-03.3 §3 / §8).
 * PR-SR-02: ownership derivado em kl_search (KL-03.3 §7.7–7.8 / KL-SR-01 §4).
 * PR-INT-02: ownership org. + derivado em kl_intelligence (KL-03.3 §7.9–7.12).
 * Sem SQL runtime. Usado por repositórios e testes arquiteturais.
 */

import {
  KL_CORE_STRUCTURES,
  KL_DERIVED_STRUCTURES,
  KL_FORBIDDEN_SCHEMAS,
  KL_FOUNDATION_SCHEMAS,
  KL_INTELLIGENCE_DERIVED_STRUCTURES,
  KL_INTELLIGENCE_ORG_STRUCTURES,
  KL_INTELLIGENCE_SCHEMAS,
  KL_INTELLIGENCE_STRUCTURES,
  KL_PROCESSING_STRUCTURES,
  KL_SEARCH_SCHEMAS,
  KL_SEARCH_STRUCTURES,
  type KlCoreStructure,
  type KlFoundationSchema,
  type KlIntelligenceDerivedStructure,
  type KlIntelligenceOrgStructure,
  type KlIntelligenceSchema,
  type KlProcessingStructure,
  type KlSearchSchema,
  type KlSearchStructure,
} from '../constants/schemas'

export type KlStructureClass = 'canonical' | 'operational' | 'derived'

export type KlPhysicalSchema =
  | KlFoundationSchema
  | KlSearchSchema
  | KlIntelligenceSchema

export type KlPhysicalStructure = {
  schema: KlPhysicalSchema
  structure:
    | KlCoreStructure
    | KlProcessingStructure
    | KlSearchStructure
    | KlIntelligenceOrgStructure
    | KlIntelligenceDerivedStructure
  class: KlStructureClass
  pk: string
}

/** Cadeia canônica de identidade (KL-03.3 §8 / §12). */
export const KL_CANONICAL_CHAIN = [
  'source',
  'document',
  'version',
  'chunk',
] as const

/** Relações estruturais mínimas materializadas (Foundation + Search + Intelligence). */
export const KL_STRUCTURAL_RELATIONS = [
  { from: 'workspace', to: 'source', via: 'workspace_id', cardinality: '1:N' },
  { from: 'workspace', to: 'document', via: 'workspace_id', cardinality: '1:N' },
  { from: 'source', to: 'document', via: 'source_id', cardinality: '1:N' },
  { from: 'document', to: 'version', via: 'document_id', cardinality: '1:N' },
  {
    from: 'document',
    to: 'version',
    via: 'current_version_id',
    cardinality: '0..1:1',
  },
  { from: 'version', to: 'chunk', via: 'version_id', cardinality: '1:N' },
  { from: 'version', to: 'asset', via: 'version_id', cardinality: '1:N' },
  {
    from: 'version',
    to: 'ingestion_job',
    via: 'version_id',
    cardinality: '1:N',
  },
  /** Derivado → canônico (unidirecional; kl_core nunca aponta a kl_search). */
  { from: 'chunk', to: 'embedding', via: 'chunk_id', cardinality: '1:N' },
  {
    from: 'workspace',
    to: 'search_index',
    via: 'workspace_id',
    cardinality: '1:N',
  },
  {
    from: 'version',
    to: 'search_index',
    via: 'version_id',
    cardinality: '1:N',
  },
  {
    from: 'document',
    to: 'search_index',
    via: 'document_id',
    cardinality: '1:N',
  },
  {
    from: 'chunk',
    to: 'search_index',
    via: 'chunk_id',
    cardinality: '1:N',
  },
  /** Intelligence → Foundation (workspace) + org. internos. */
  {
    from: 'workspace',
    to: 'subject',
    via: 'workspace_id',
    cardinality: '1:N',
  },
  { from: 'subject', to: 'topic', via: 'subject_id', cardinality: '1:N' },
  {
    from: 'workspace',
    to: 'concept',
    via: 'workspace_id',
    cardinality: '1:N',
  },
  {
    from: 'workspace',
    to: 'relation',
    via: 'workspace_id',
    cardinality: '1:N',
  },
  {
    from: 'workspace',
    to: 'summary',
    via: 'workspace_id',
    cardinality: '1:N',
  },
  {
    from: 'workspace',
    to: 'graph_view',
    via: 'workspace_id',
    cardinality: '1:N',
  },
] as const

export const KL_PHYSICAL_CATALOG: readonly KlPhysicalStructure[] = [
  {
    schema: 'kl_core',
    structure: 'workspace',
    class: 'canonical',
    pk: 'workspace_id',
  },
  {
    schema: 'kl_core',
    structure: 'source',
    class: 'canonical',
    pk: 'source_id',
  },
  {
    schema: 'kl_core',
    structure: 'document',
    class: 'canonical',
    pk: 'document_id',
  },
  {
    schema: 'kl_core',
    structure: 'version',
    class: 'canonical',
    pk: 'version_id',
  },
  {
    schema: 'kl_core',
    structure: 'asset',
    class: 'canonical',
    pk: 'asset_id',
  },
  {
    schema: 'kl_core',
    structure: 'chunk',
    class: 'canonical',
    pk: 'chunk_id',
  },
  {
    schema: 'kl_processing',
    structure: 'ingestion_job',
    class: 'operational',
    pk: 'ingestion_job_id',
  },
  {
    schema: 'kl_search',
    structure: 'embedding',
    class: 'derived',
    pk: 'embedding_id',
  },
  {
    schema: 'kl_search',
    structure: 'search_index',
    class: 'derived',
    pk: 'search_index_id',
  },
  {
    schema: 'kl_intelligence',
    structure: 'subject',
    class: 'canonical',
    pk: 'subject_id',
  },
  {
    schema: 'kl_intelligence',
    structure: 'topic',
    class: 'canonical',
    pk: 'topic_id',
  },
  {
    schema: 'kl_intelligence',
    structure: 'concept',
    class: 'canonical',
    pk: 'concept_id',
  },
  {
    schema: 'kl_intelligence',
    structure: 'relation',
    class: 'canonical',
    pk: 'relation_id',
  },
  {
    schema: 'kl_intelligence',
    structure: 'summary',
    class: 'derived',
    pk: 'summary_id',
  },
  {
    schema: 'kl_intelligence',
    structure: 'graph_view',
    class: 'derived',
    pk: 'graph_view_id',
  },
] as const

export const KL_PHYSICAL_OWNERSHIP = {
  foundationSchemas: KL_FOUNDATION_SCHEMAS,
  searchSchemas: KL_SEARCH_SCHEMAS,
  intelligenceSchemas: KL_INTELLIGENCE_SCHEMAS,
  forbiddenSchemas: KL_FORBIDDEN_SCHEMAS,
  coreStructures: KL_CORE_STRUCTURES,
  processingStructures: KL_PROCESSING_STRUCTURES,
  searchStructures: KL_SEARCH_STRUCTURES,
  intelligenceStructures: KL_INTELLIGENCE_STRUCTURES,
  intelligenceOrgStructures: KL_INTELLIGENCE_ORG_STRUCTURES,
  intelligenceDerivedStructures: KL_INTELLIGENCE_DERIVED_STRUCTURES,
  derivedNeverInCore: KL_DERIVED_STRUCTURES,
  catalog: KL_PHYSICAL_CATALOG,
  canonicalChain: KL_CANONICAL_CHAIN,
  relations: KL_STRUCTURAL_RELATIONS,
  /** Dependência física: kl_search → kl_core (read). Nunca o inverso. */
  searchDependsOn: 'kl_core' as const,
  coreDependsOnSearch: false as const,
  /** Dependência física: kl_intelligence → kl_core (read). Nunca o inverso. */
  intelligenceDependsOn: 'kl_core' as const,
  coreDependsOnIntelligence: false as const,
  searchDependsOnIntelligence: false as const,
  intelligenceDependsOnSearch: false as const,
} as const
