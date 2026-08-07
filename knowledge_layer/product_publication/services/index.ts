/**
 * knowledge_layer/product_publication/services — services do Product Publication Runtime.
 *
 * PR-PUB-13: Library + Import + Monitoring + Publication + History + MonitoringSurface +
 * Connector Framework + Channel Matrix wired; ProductPublication permanece NOT_WIRED.
 * Applications NÃO importam este diretório (Boundary Freeze).
 */

export {
  KlProductPublicationError,
  notWired,
} from './errors'
export type { KlProductPublicationErrorCode } from './errors'

export { createProductPublicationService } from './product-publication.service'
export { createLibraryService } from './library.service'
export type { LibraryServiceDeps } from './library.service'
export {
  LIBRARY_ITEM_TRANSITIONS,
  canArchiveLibraryItem,
  canMoveLibraryItem,
  canRestoreLibraryItem,
} from './library-lifecycle'
export { createImportService } from './import.service'
export type { ImportServiceDeps } from './import.service'
export {
  IMPORT_STATE_TRANSITIONS,
  canDispatchImport,
  canQueueImport,
  canRegisterImport,
  canTransitionImport,
} from './import-lifecycle'
export { createPublicationService } from './publication.service'
export type { PublicationServiceDeps } from './publication.service'
export {
  PUBLICATION_STATUS_TRANSITIONS,
  PUBLICATION_TERMINAL_STATUSES,
  READY_FOR_PUBLICATION,
  canPublishFromAcquisitionState,
  canTransitionPublication,
  isTerminalPublicationStatus,
} from './publication-lifecycle'
export { createHistoryService } from './history.service'
export type { HistoryServiceDeps } from './history.service'
export {
  HISTORY_AVAILABLE,
  HISTORY_RECORDED_EVENT,
  HISTORY_STATUSES,
  PUBLISHED_EVENT,
} from './history-lifecycle'
export { createMonitoringService } from './monitoring.service'
export type { MonitoringServiceDeps } from './monitoring.service'
export {
  PIPELINE_HAPPY_PATH,
  buildPipelineStageFlags,
  pipelinePercent,
  pipelineStageIndex,
  projectAcquisitionStateToStage,
} from './monitoring-lifecycle'
export { createMonitoringSurfaceService } from './monitoring-surface.service'
export type { MonitoringSurfaceServiceDeps } from './monitoring-surface.service'
export {
  MONITORING_SURFACE_STATUS,
  MONITORING_SURFACE_TERMINAL_STAGES,
  isActivePipelineStage,
  isFailedPipelineStage,
} from './monitoring-surface-lifecycle'
export { createConnectorService } from './connector.service'
export type { ConnectorServiceDeps } from './connector.service'
export {
  CONNECTOR_FRAMEWORK_STATUS,
  CONNECTOR_META,
  forceDisabledEnabled,
  forceDisabledStatus,
  isConnectorId,
} from './connector-lifecycle'
export { createChannelMatrixService } from './channel-matrix.service'
export type { ChannelMatrixServiceDeps } from './channel-matrix.service'
export {
  CHANNEL_MATRIX_META,
  FORMAT_CHANNEL_STATUS,
  FORMAT_LABELS,
  capabilityMap,
  emptyCapabilityMap,
  isChannelId,
  isSupportedFormat,
} from './channel-matrix-lifecycle'

export const KL_PRODUCT_PUBLICATION_SERVICES = {
  area: 'services',
  phase: 'PR-PUB-13' as const,
  status: 'product-publication-runtime-complete' as const,
  wired: true as const,
  placeholders: true as const,
  productPublication: false as const,
  library: true as const,
  import: true as const,
  publication: true as const,
  history: true as const,
  monitoring: true as const,
  monitoringSurface: true as const,
  connectorFramework: true as const,
  channelMatrix: true as const,
  exposesAggregates: false as const,
  upload: false as const,
  ocr: false as const,
  storage: false as const,
  processing: false as const,
  ui: false as const,
  organizesOnly: true as const,
  orchestratesImportOnly: true as const,
  projectsPipelineOnly: true as const,
  publishesOnly: true as const,
  recordsHistoryOnly: true as const,
  queriesMonitoringSurfaceOnly: true as const,
  registersConnectorsOnly: true as const,
  declaresChannelMatrixOnly: true as const,
  createsCanonicalVersion: false as const,
} as const
