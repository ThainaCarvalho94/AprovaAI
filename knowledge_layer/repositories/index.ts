/**
 * knowledge_layer/repositories — persistência interna KL.
 *
 * PR-KL-02: Physical Persistence Core — skeleton de ownership + catálogo físico.
 * PR-KL-03: contratos mínimos de Aggregate (sem queries / sem Search).
 * PR-KL-04: contratos mínimos de Ingestion Job (kl_processing).
 * PR-KL-05: contratos mínimos de Publication Eligibility (sem Record).
 * PR-SR-02: Physical Persistence kl_search — ownership derivado (sem I/O).
 * PR-SR-03: contratos de lifecycle Embedding em kl_search (sem SQL).
 * PR-SR-04: contratos de lifecycle Search Index em kl_search (sem SQL).
 * PR-INT-02: Physical Persistence kl_intelligence — ownership org./derivado (sem I/O).
 * Distinct de `@/repositories/knowledge.repository` (Contest taxonomy).
 * Applications NÃO importam este diretório (Boundary Freeze).
 *
 * Sem queries complexas. Sem integração com Learning Engine.
 */

export {
  KL_CANONICAL_CHAIN,
  KL_PHYSICAL_CATALOG,
  KL_PHYSICAL_OWNERSHIP,
  KL_STRUCTURAL_RELATIONS,
} from './physical-catalog'
export type {
  KlPhysicalSchema,
  KlPhysicalStructure,
  KlStructureClass,
} from './physical-catalog'

export {
  KL_CORE_REPOSITORY,
  KL_CORE_REPOSITORY_CONTRACTS,
} from './kl-core.repository'
export type {
  KlAssetRepositoryContract,
  KlChunkRepositoryContract,
  KlCoreRepositoryContracts,
  KlCoreRepositoryHandles,
  KlDocumentRepositoryContract,
  KlSourceRepositoryContract,
  KlVersionRepositoryContract,
} from './kl-core.repository'

export {
  KL_INGESTION_JOB_PERSISTED_STATES,
  KL_PROCESSING_REPOSITORY,
  KL_PROCESSING_REPOSITORY_CONTRACTS,
} from './kl-processing.repository'
export type {
  KlIngestionJobRepositoryContract,
  KlProcessingRepositoryContracts,
  KlProcessingRepositoryHandles,
} from './kl-processing.repository'

export {
  KL_PUBLICATION_REPOSITORY,
  KL_PUBLICATION_REPOSITORY_CONTRACTS,
} from './kl-publication.repository'
export type {
  KlPublicationEligibilityRepositoryContract,
  KlPublicationRecordExtensionContract,
  KlPublicationRepositoryContracts,
} from './kl-publication.repository'

export {
  KL_SEARCH_REPOSITORY,
  KL_SEARCH_REPOSITORY_CONTRACTS,
} from './kl-search.repository'
export type {
  KlEmbeddingRepositoryContract,
  KlEmbeddingScheduleInput,
  KlSearchIndexRepositoryContract,
  KlSearchIndexScheduleInput,
  KlSearchRepositoryContracts,
  KlSearchRepositoryHandles,
} from './kl-search.repository'

export {
  KL_INTELLIGENCE_REPOSITORY,
  KL_INTELLIGENCE_REPOSITORY_CONTRACTS,
} from './kl-intelligence.repository'
export type { KlIntelligenceRepositoryHandles } from './kl-intelligence.repository'

export const KL_REPOSITORIES = {
  area: 'repositories',
  phase: 'PR-INT-03',
  status: 'intelligence-org-lifecycle-contracts',
  core: 'kl_core',
  processing: 'kl_processing',
  search: 'kl_search',
  intelligence: 'kl_intelligence',
  publication: 'eligibility-contracts',
} as const
