/**
 * knowledge_layer/ports/public-types — DTOs públicos estáveis
 * (PR-KL-06 · PR-SR-07/08 · PR-INT-09 · PR-KA-07…08 · PR-PUB-09…10).
 *
 * Contratos de superfície apenas. Sem Aggregates, sem Rows físicas, sem Asset.
 * Sem Embedding vector, sem search_index row, sem metadata de runtime interno.
 * Sem repositories / providers / createIntelligenceRuntime / createAcquisitionRuntime /
 * createProductPublicationRuntime.
 * Consumidores importam estes tipos exclusivamente via `@/knowledge_layer`.
 */

/** Estado público de documento (espelho semântico; não é row física). */
export type KlDocumentPublicationState =
  | 'draft'
  | 'processing'
  | 'ready'
  | 'deprecated'
  | 'deleted'

/** Estado público de versão. */
export type KlVersionPublicationState =
  | 'draft'
  | 'processing'
  | 'ready'
  | 'superseded'
  | 'deprecated'

/** Estado público de job de ingestão. */
export type KlIngestionJobPublicState =
  | 'started'
  | 'processing'
  | 'succeeded'
  | 'failed'

/** Referência pública a Document — sem Source/Asset. */
export type KlDocumentRef = {
  document_id: string
  workspace_id: string
}

/** Visão pública de Document. */
export type KlDocumentView = KlDocumentRef & {
  title: string
  document_type: string
  scope: string | null
  publication_state: KlDocumentPublicationState
  current_version_id: string | null
  deleted_at: string | null
}

/** Referência pública a Version — Citation sempre aponta Version concreta. */
export type KlVersionRef = {
  version_id: string
  document_id: string
}

/** Visão pública de Version — sem content binário / Asset. */
export type KlVersionView = KlVersionRef & {
  version_number: number
  publication_state: KlVersionPublicationState
  content_hash: string | null
}

/** Referência pública a Ingestion Job. */
export type KlIngestionJobRef = {
  job_id: string
}

/** Visão pública de progresso de ingestão. */
export type KlIngestionJobView = KlIngestionJobRef & {
  document_id: string
  version_id: string
  source_id: string
  job_state: KlIngestionJobPublicState
  current_stage: string | null
  completed_stages: readonly string[]
  freeze_completed: boolean
  failure_reason: string | null
}

/** Motivos públicos de inelegibilidade (espelho de política; sem Record). */
export type KlPublicationIneligibilityPublicReason =
  | 'VERSION_NOT_FROZEN'
  | 'PIPELINE_NOT_SUCCEEDED'
  | 'INTEGRITY_NOT_VALIDATED'
  | 'PENDING_FAILURE'
  | 'CURRENT_VERSION_INCONSISTENT'
  | 'DOCUMENT_NOT_CONSUMABLE'
  | 'VERSION_JOB_MISMATCH'

/**
 * Decisão pública de elegibilidade.
 * `published` permanece false até Publication Runtime (fora desta PR).
 */
export type KlPublicationEligibilityView = {
  version_id: string
  document_id: string
  publicationEligible: boolean
  reasons: readonly KlPublicationIneligibilityPublicReason[]
  published: false
  publication_record_id: null
}

/**
 * Contexto público mínimo para avaliar elegibilidade.
 * Orquestra Domain — não duplica regras.
 */
export type KlPublicationEligibilityInput = {
  version: Pick<KlVersionView, 'version_id' | 'document_id' | 'publication_state'>
  document: Pick<
    KlDocumentView,
    | 'document_id'
    | 'current_version_id'
    | 'publication_state'
    | 'deleted_at'
    | 'scope'
  >
  job: Pick<
    KlIngestionJobView,
    | 'job_state'
    | 'freeze_completed'
    | 'completed_stages'
    | 'failure_reason'
    | 'version_id'
    | 'document_id'
  >
  integrity_validated?: boolean
}

/**
 * Citation pública — sempre Version concreta (tipicamente Chunk).
 * Nunca Asset. Nunca “current” abstrato.
 */
export type KlCitationRef = {
  citation_id: string
  version_id: string
  document_id: string
  chunk_id: string | null
}

export type KlCitationView = KlCitationRef & {
  excerpt: string | null
  location: string | null
}

/** Entrada pública para iniciar ingestão (scaffold — sem I/O). */
export type KlStartIngestionInput = {
  job_id: string
  source_id: string
  document_id: string
  version_id: string
  asset_id?: string | null
  correlation_id?: string | null
}

/** Status estrutural do runtime / superfície pública. */
export type KlRuntimeStatus = {
  module: 'knowledge_layer'
  publicSurface: '@/knowledge_layer'
  phase: string
  status: string
  publicDoor: 'knowledge-services'
  /** Search Runtime acessível via Knowledge Services (PR-SR-07). */
  searchRuntime: true
  /** Retrieval + Context Assembly acessíveis via Knowledge Services. */
  retrievalRuntime: true
  /** Intelligence Runtime acessível via Knowledge Services (PR-INT-09). */
  intelligenceRuntime: true
  /** Recommendation acessível via Knowledge Services (PR-INT-09). */
  recommendationRuntime: true
  /** Derived Intelligence (Summary / Graph) via Knowledge Services (PR-INT-09). */
  derivedRuntime: true
  /** Acquisition Runtime acessível via Knowledge Services (PR-KA-07…08). */
  acquisitionRuntime: true
  /** Product Publication Runtime acessível via Knowledge Services (PR-PUB-09). */
  productPublicationRuntime: true
  /** Consumidores externos (LE) ainda não integrados. */
  consumersWired: false
  assetOnSurface: false
}

/** DTOs públicos Search / Retrieval / Context Assembly (PR-SR-07). */
export type {
  KlAssembledCitation,
  KlAssembledChunkRef,
  KlAssembledContextView,
  KlAssembledDocumentGroup,
  KlAssembledVersionRef,
  KlAssemblyNeed,
  KlCanonicalHitRef,
  KlDiscoveryNeed,
  KlNormalizedAssemblyHit,
  KlRetrievalIntent,
  KlRetrievalOrigin,
  KlRetrievalSelectedHit,
  KlRetrievalSetView,
  KlSearchResultView,
  KlSearchScope,
} from '../search/ports/public-types'

/** DTOs públicos Intelligence / Recommendation / Derived (PR-INT-09). */
export type {
  KlBuildGraphViewNeed,
  KlBuildSummaryNeed,
  KlConfidenceBand,
  KlConfidenceView,
  KlEvidenceView,
  KlGraphView,
  KlGraphViewStatus,
  KlIntelligenceScope,
  KlInterpretationNeed,
  KlInterpretationView,
  KlInterpretedConcept,
  KlInterpretedReference,
  KlInterpretedRelation,
  KlPriorityView,
  KlRankingView,
  KlRecommendationItem,
  KlRecommendationNeed,
  KlRecommendationReason,
  KlRecommendationType,
  KlRecommendationView,
  KlReviewView,
  KlSignalBundleView,
  KlSignalView,
  KlStructuralEvidence,
  KlSummaryStatus,
  KlSummaryView,
  KlWeaknessKind,
  KlWeaknessView,
} from '../intelligence/ports/public-types'

/** DTOs públicos Acquisition (PR-KA-07…08) — reexport seletivo. */
export type {
  AcquisitionJobView,
  AcquisitionRequest,
  ExtractionNeed,
  ExtractionResult,
  NormalizationNeed,
  NormalizationResult,
  PublicationPreparationNeed,
  PublicationPreparationResult,
  RegisteredSource,
  ValidationNeed,
  ValidationResult,
} from '../acquisition/ports/public-types'

export type { RegisterSourceInput } from '../acquisition/ports/source.port'

/** DTOs públicos Product Publication (PR-PUB-09…11) — reexport seletivo. */
export type {
  AssetReference,
  ChannelCapabilityView,
  ChannelId,
  ChannelMatrixMetadata,
  ChannelMatrixView,
  ChannelSummary,
  CollectionView,
  ConnectorCapability,
  ConnectorDescriptor,
  ConnectorId,
  ConnectorMetadata,
  ConnectorStatus,
  ConnectorSummary,
  ConnectorView,
  FolderView,
  FormatCapability,
  FormatCapabilityMap,
  HistoryNeed,
  HistoryReference,
  HistoryStatus,
  HistorySummary,
  ImportChannel,
  ImportHistory,
  ImportHistoryEntry,
  ImportJobView,
  ImportNeed,
  ImportState,
  ImportSummary,
  ImportView,
  JobProjection,
  LibraryHistory,
  LibraryHistoryEntry,
  LibraryItemView,
  LibraryNeed,
  LibrarySummary,
  LibraryView,
  MonitoringJobView,
  MonitoringNeed,
  MonitoringPublicationView,
  MonitoringSummary,
  MonitoringSurfaceItem,
  MonitoringSurfaceView,
  MonitoringView,
  PipelineHistoryEntry,
  PipelineProgress,
  PipelineProjection,
  PipelineStage,
  ProductPublicationScope,
  ProductPublicationState,
  PublicationHistoryEntry,
  PublicationHistoryView,
  PublicationNeed,
  PublicationReference,
  PublicationResult,
  PublicationStatus,
  PublicationSummary,
  PublicationTimeline,
  PublicationVersionView,
  PublicationView,
  PublishedItemView,
  SupportedFormat,
  SupportedFormatView,
} from '../product_publication/ports/public-types'

export {
  CHANNEL_IDS,
  CONNECTOR_IDS,
  FORMAT_CAPABILITIES,
  SUPPORTED_FORMATS,
} from '../product_publication/ports/public-types'

export type {
  CreateCollectionInput,
  CreateFolderInput,
  MoveItemDestination,
  StructuralItemInput,
} from '../product_publication/ports/library.port'

export const KL_PUBLIC_CONTRACTS = {
  area: 'ports',
  phase: 'PR-SR-09',
  status: 'search-runtime-complete',
  exposesAsset: false as const,
  exposesAggregates: false as const,
  exposesRepositories: false as const,
  exposesEmbedding: false as const,
  exposesSearchIndex: false as const,
  exposesVectors: false as const,
  /** Intelligence Runtime exposto só via thin ports (PR-INT-09). */
  intelligenceRuntime: true as const,
  recommendationRuntime: true as const,
  derivedRuntime: true as const,
  /** Factory createIntelligenceRuntime nunca sobe à porta pública. */
  exposesIntelligenceRuntimeFactory: false as const,
  /** Acquisition Runtime exposto só via thin port (PR-KA-07…08). */
  acquisitionRuntime: true as const,
  /** Factory createAcquisitionRuntime nunca sobe à porta pública. */
  exposesAcquisitionRuntimeFactory: false as const,
  /** Product Publication Runtime exposto só via thin port (PR-PUB-09). */
  productPublicationRuntime: true as const,
  /** Factory createProductPublicationRuntime nunca sobe à porta pública. */
  exposesProductPublicationRuntimeFactory: false as const,
  exposesUpload: false as const,
  exposesOcr: false as const,
  exposesStorage: false as const,
  exposesProcessing: false as const,
  exposesUi: false as const,
} as const
