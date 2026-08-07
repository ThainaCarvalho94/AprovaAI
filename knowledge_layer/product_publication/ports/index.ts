/**
 * knowledge_layer/product_publication/ports — contratos públicos do Product Publication Runtime.
 *
 * PR-PUB-13: Library + Import + Monitoring + Publication + History + MonitoringSurface +
 * Connector Framework + Channel Matrix wired; superfície pública via Knowledge Services
 * (`kl.productPublication`).
 * Applications NÃO importam este diretório (Boundary Freeze).
 * Superfície do BC = barrel `knowledge_layer/product_publication` (interno).
 */

import type { ChannelMatrixServicePort } from './channel-matrix.port'
import type { ConnectorServicePort } from './connector.port'
import type { HistoryServicePort } from './history.port'
import type { ImportServicePort } from './import.port'
import type { LibraryServicePort } from './library.port'
import type { MonitoringServicePort } from './monitoring.port'
import type { MonitoringSurfacePort } from './monitoring-surface.port'
import type { ProductPublicationServicePort } from './product-publication.port'
import type { PublicationServicePort } from './publication.port'

export type { ProductPublicationServicePort } from './product-publication.port'
export type {
  CreateCollectionInput,
  CreateFolderInput,
  LibraryServicePort,
  MoveItemDestination,
  StructuralItemInput,
} from './library.port'
export type { ImportServicePort } from './import.port'
export type { PublicationServicePort } from './publication.port'
export type { HistoryServicePort } from './history.port'
export type { MonitoringServicePort } from './monitoring.port'
export type {
  MonitoringSurfacePort,
  MonitoringSurfaceServicePort,
} from './monitoring-surface.port'
export type {
  ConnectorPort,
  ConnectorServicePort,
} from './connector.port'
export type { ConnectorProviderPort } from './connector-provider.port'
export type {
  ChannelMatrixPort,
  ChannelMatrixServicePort,
} from './channel-matrix.port'
export type { ChannelCapabilityProviderPort } from './channel-capability-provider.port'
export type { KnowledgeAcquisitionPort } from './knowledge-acquisition.port'
export type { AcquisitionMonitoringPort } from './acquisition-monitoring.port'
export type { KnowledgePublicationPort } from './knowledge-publication.port'
export type { CanonicalReferencePort } from './canonical-reference.port'

export type {
  LibraryReadPort,
  LibraryRepositoryPort,
  LibraryWritePort,
  CollectionRecord,
  FolderRecord,
  LibraryHistoryRecord,
  LibraryItemRecord,
  LibraryRecord,
} from './library-repository.port'

export type {
  ImportReadPort,
  ImportRepositoryPort,
  ImportWritePort,
  ImportHistoryRecord,
  ImportRecord,
} from './import-repository.port'

export type {
  MonitoringReadPort,
  MonitoringRepositoryPort,
  MonitoringWritePort,
  PipelineHistoryRecord,
  PipelineProjectionRecord,
} from './monitoring-repository.port'

export type {
  PublicationReadPort,
  PublicationRepositoryPort,
  PublicationWritePort,
  PublicationHistoryRecord,
  PublicationRecord,
} from './publication-repository.port'

export type {
  HistoryReadPort,
  HistoryRepositoryPort,
  HistoryWritePort,
  HistoryRecord,
  PublicationVersionRecord,
} from './history-repository.port'

export type {
  MonitoringSurfaceReadPort,
  MonitoringSurfaceRepositoryPort,
  MonitoringJobRecord,
  MonitoringPublicationRecord,
} from './monitoring-surface-repository.port'

export type {
  ConnectorReadPort,
  ConnectorRepositoryPort,
  ConnectorWritePort,
  ConnectorRecord,
} from './connector-repository.port'

export type {
  ChannelMatrixReadPort,
  ChannelMatrixRepositoryPort,
  ChannelMatrixRecord,
} from './channel-matrix-repository.port'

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
} from './public-types'

export {
  CHANNEL_IDS,
  CONNECTOR_IDS,
  FORMAT_CAPABILITIES,
  KL_PRODUCT_PUBLICATION_CONTRACTS,
  SUPPORTED_FORMATS,
} from './public-types'

/** Bundle composto pela factory do Product Publication Runtime. */
export type ProductPublicationRuntimeServices = {
  readonly productPublication: ProductPublicationServicePort
  readonly library: LibraryServicePort
  readonly import: ImportServicePort
  readonly publication: PublicationServicePort
  readonly history: HistoryServicePort
  readonly monitoring: MonitoringServicePort
  readonly monitoringSurface: MonitoringSurfacePort
  readonly connectors: ConnectorServicePort
  readonly channelMatrix: ChannelMatrixServicePort
}
