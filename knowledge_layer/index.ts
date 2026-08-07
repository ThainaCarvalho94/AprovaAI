/**
 * Knowledge Layer Runtime — API pública oficial (`@/knowledge_layer`).
 *
 * PR-KL-01 — Boundary Freeze & Module Skeleton.
 * PR-KL-02 — Physical Persistence Core (schemas internos; sem API de negócio).
 * PR-KL-03 — Aggregates & Freeze Rules (domínio interno; sem API de negócio).
 * PR-KL-04 — Pipeline Job Skeleton (orquestração estrutural interna).
 * PR-KL-05 — Publication Eligibility Stub (disponibilidade; sem Publication Runtime).
 * PR-KL-06 — Knowledge Services Scaffold (única porta pública; thin KL-07 / G-04).
 * PR-KL-07 — Architecture Tests Consolidation (AT-01…AT-09; sem novas capabilities).
 * PR-KL-08 — Final Cleanup & Docs Sync (consolidação; sem mudança de comportamento).
 * PR-SR-07 — Knowledge Services Extension (Search / Retrieval / Context públicos).
 * PR-SR-08 — Architecture Tests & Cleanup (consolidação Sprint 2; sem mudança funcional).
 * PR-SR-09 — Final Cleanup & Docs Sync (`search-runtime-complete`; sem mudança funcional).
 * PR-INT-09 — Knowledge Services Extension (Intelligence / Recommendation / Derived públicos).
 * PR-KA-07 — Knowledge Services Extension (Acquisition público).
 * PR-KA-08 — Architecture Tests & Cleanup (consolidação Acquisition; sem mudança funcional).
 * PR-KA-09 — Final Cleanup & Docs Sync (`acquisition-runtime-complete`; sem mudança funcional).
 * PR-PUB-09 — Knowledge Services Product Extension (Product Publication público).
 * PR-PUB-10 — Connector Framework (registro estrutural de conectores futuros).
 * PR-PUB-11 — Format & OCR Channel Matrix (matriz estrutural de formatos/capabilities).
 * PR-PUB-12 — Architecture Tests & Cleanup (consolidação; sem mudança funcional).
 * PR-PUB-13 — Final Cleanup & Docs Sync (`product-publication-runtime-complete`; sem mudança funcional).
 * PR-USER-08 — Product Flow composition complete (`product-flow-complete`; NÃO exportado aqui; sem mudança funcional).
 *
 * Permitido fora deste módulo:
 * - somente imports de `@/knowledge_layer` (este barrel)
 *
 * NÃO importar de: internal/, core/, processing/, repositories/,
 * services/, ports/, factories/, types/, constants/, utils/, tests/,
 * domain/, persistence/, aggregates/, entities/, storage/, search/,
 * intelligence/, acquisition/, product_publication/.
 * ESLint (no-restricted-imports) bloqueia esses caminhos fora de knowledge_layer/**.
 *
 * Isolamento de namespace (G-01):
 * - Este módulo NÃO é Contest `knowledge.service` / `knowledge.repository`.
 * - Este módulo NÃO é `learning_engine/internal/knowledge.port`.
 * - Sem reexports, aliases ou compartilhamento de namespace com Contest knowledge*.
 * - LE permanece no adapter Contest interno até Sprint de integração.
 *
 * Fronteira (G-02 / G-03):
 * - Foundation Runtime permanece congelada (PR-KL-08).
 * - Search Runtime é consumido apenas via esta porta (PR-SR-07…PR-SR-09).
 * - Intelligence Runtime é consumido apenas via esta porta (PR-INT-09).
 * - Acquisition Runtime é consumido apenas via esta porta (PR-KA-07…PR-KA-09).
 * - Product Publication Runtime é consumido apenas via esta porta (PR-PUB-09…PR-PUB-13).
 * - Product Flow (composição) vive em `product_flow/**` e NÃO é exportado por este barrel (PR-USER-08).
 * - Knowledge Layer não conhece Learning Engine (KL ↛ LE).
 *
 * Aggregates & Freeze Rules vivem em core/ (interno) — não exportados aqui.
 * Pipeline Job + Publication Eligibility vivem em processing/ (interno) — não exportados.
 * Persistência física (kl_core / kl_processing / kl_search / kl_intelligence) é interna — não exportada.
 * Search Runtime (embedding / index / repos / providers) é interno — não exportado.
 * Intelligence Runtime (repos / providers / strategies / createIntelligenceRuntime) é interno — não exportado.
 * Acquisition Runtime (providers / repos / policies / createAcquisitionRuntime) é interno — não exportado.
 * Product Publication Runtime (stores / adapters / createProductPublicationRuntime) é interno — não exportado.
 */

import { KNOWLEDGE_LAYER_RUNTIME_META } from './services/runtime-meta'

/** Identidade do runtime — superfície pública mínima. */
export const KNOWLEDGE_LAYER_RUNTIME = {
  ...KNOWLEDGE_LAYER_RUNTIME_META,
  foundation: [
    'PR-KL-01',
    'PR-KL-02',
    'PR-KL-03',
    'PR-KL-04',
    'PR-KL-05',
    'PR-KL-06',
    'PR-KL-07',
    'PR-KL-08',
  ] as const,
  searchExtension: 'PR-SR-09' as const,
  intelligenceExtension: 'PR-INT-09' as const,
  acquisitionExtension: 'PR-KA-09' as const,
  productPublicationExtension: 'PR-PUB-13' as const,
  publicDoor: 'knowledge-services' as const,
  /** Thin KL-07 scaffold (G-04) — Search/Intelligence/Acquisition/Product Publication thin+. */
  thinContract: 'G-04' as const,
  searchRuntime: true as const,
  retrievalRuntime: true as const,
  contextRuntime: true as const,
  intelligenceRuntime: true as const,
  recommendationRuntime: true as const,
  derivedRuntime: true as const,
  acquisitionRuntime: true as const,
  productPublicationRuntime: true as const,
} as const

export type KnowledgeLayerRuntime = typeof KNOWLEDGE_LAYER_RUNTIME

// ── Factory / fachada ───────────────────────────────────────────────────────
export { createKnowledgeServices } from './factories/create-knowledge-services'

// ── Services (constructors) ─────────────────────────────────────────────────
export {
  createAcquisitionService,
  createCitationService,
  createContextService,
  createDerivedIntelligenceService,
  createDocumentService,
  createIngestionService,
  createIntelligenceService,
  createKnowledgeService,
  createProductPublicationService,
  createPublicationService,
  createRecommendationService,
  createRetrievalService,
  createSearchService,
  createVersionService,
  KlServiceError,
} from './services'

export type {
  AcquisitionServiceDeps,
  ContextServiceDeps,
  DerivedIntelligenceServiceDeps,
  IntelligenceServiceDeps,
  KnowledgeServiceDeps,
  KlServiceErrorCode,
  ProductPublicationServiceDeps,
  RecommendationServiceDeps,
  RetrievalServiceDeps,
  SearchServiceDeps,
} from './services'

// ── Ports / contratos públicos ──────────────────────────────────────────────
export type {
  AcquisitionServicePort,
  ChannelMatrixPort,
  ChannelMatrixServicePort,
  CitationServicePort,
  ConnectorPort,
  ConnectorServicePort,
  ContextServicePort,
  DerivedIntelligenceServicePort,
  DocumentServicePort,
  HistoryServicePort,
  ImportServicePort,
  IngestionServicePort,
  IntelligenceServicePort,
  KnowledgeServicePort,
  KnowledgeServices,
  LibraryServicePort,
  MonitoringServicePort,
  MonitoringSurfaceServicePort,
  ProductLogicalPublicationServicePort,
  ProductPublicationServicePort,
  PublicationServicePort,
  RecommendationServicePort,
  RetrievalServicePort,
  SearchServicePort,
  VersionServicePort,
} from './ports'

export type {
  AcquisitionJobView,
  AcquisitionRequest,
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
  CreateCollectionInput,
  CreateFolderInput,
  ExtractionResult,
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
  KlAssembledCitation,
  KlAssembledChunkRef,
  KlAssembledContextView,
  KlAssembledDocumentGroup,
  KlAssembledVersionRef,
  KlAssemblyNeed,
  KlBuildGraphViewNeed,
  KlBuildSummaryNeed,
  KlCanonicalHitRef,
  KlCitationRef,
  KlCitationView,
  KlConfidenceBand,
  KlConfidenceView,
  KlDiscoveryNeed,
  KlDocumentPublicationState,
  KlDocumentRef,
  KlDocumentView,
  KlEvidenceView,
  KlGraphView,
  KlGraphViewStatus,
  KlIngestionJobPublicState,
  KlIngestionJobRef,
  KlIngestionJobView,
  KlIntelligenceScope,
  KlInterpretationNeed,
  KlInterpretationView,
  KlInterpretedConcept,
  KlInterpretedReference,
  KlInterpretedRelation,
  KlNormalizedAssemblyHit,
  KlPriorityView,
  KlPublicationEligibilityInput,
  KlPublicationEligibilityView,
  KlPublicationIneligibilityPublicReason,
  KlRankingView,
  KlRecommendationItem,
  KlRecommendationNeed,
  KlRecommendationReason,
  KlRecommendationType,
  KlRecommendationView,
  KlRetrievalIntent,
  KlRetrievalOrigin,
  KlRetrievalSelectedHit,
  KlRetrievalSetView,
  KlReviewView,
  KlRuntimeStatus,
  KlSearchResultView,
  KlSearchScope,
  KlSignalBundleView,
  KlSignalView,
  KlStartIngestionInput,
  KlStructuralEvidence,
  KlSummaryStatus,
  KlSummaryView,
  KlVersionPublicationState,
  KlVersionRef,
  KlVersionView,
  KlWeaknessKind,
  KlWeaknessView,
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
  MoveItemDestination,
  NormalizationResult,
  PipelineHistoryEntry,
  PipelineProgress,
  PipelineProjection,
  PipelineStage,
  ProductPublicationScope,
  ProductPublicationState,
  PublicationHistoryEntry,
  PublicationHistoryView,
  PublicationNeed,
  PublicationPreparationResult,
  PublicationReference,
  PublicationResult,
  PublicationStatus,
  PublicationSummary,
  PublicationTimeline,
  PublicationVersionView,
  PublicationView,
  PublishedItemView,
  StructuralItemInput,
  SupportedFormat,
  SupportedFormatView,
  ValidationResult,
} from './ports'

export {
  CHANNEL_IDS,
  CONNECTOR_IDS,
  FORMAT_CAPABILITIES,
  KL_PUBLIC_CONTRACTS,
  SUPPORTED_FORMATS,
} from './ports'
