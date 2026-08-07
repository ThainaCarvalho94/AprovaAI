/**
 * knowledge_layer/product_publication/internal — adapters in-memory (PR-PUB-13).
 *
 * Library + Import + Monitoring + Publication + History + Connector + ChannelMatrix
 * stores em memória + MonitoringSurface repository facade + adapters KS
 * (acquisition / versions read-only) + structural connector / channel providers.
 * Sem SQL, sem upload, sem OCR, sem Storage, sem auth externa.
 * Applications NÃO importam este diretório (Boundary Freeze).
 */

export { createInMemoryLibraryStore } from './in-memory-library-store'
export { createInMemoryImportStore } from './in-memory-import-store'
export { createInMemoryMonitoringStore } from './in-memory-monitoring-store'
export { createInMemoryPublicationStore } from './in-memory-publication-store'
export { createInMemoryHistoryStore } from './in-memory-history-store'
export { createInMemoryConnectorStore } from './in-memory-connector-store'
export { createInMemoryChannelMatrixStore } from './in-memory-channel-matrix-store'
export { createStructuralConnectorProvider } from './structural-connector-provider'
export { createStructuralChannelCapabilityProvider } from './structural-channel-capability-provider'
export { createMonitoringSurfaceRepository } from './monitoring-surface-repository'
export type { MonitoringSurfaceRepositoryDeps } from './monitoring-surface-repository'
export { createKnowledgeAcquisitionAdapter } from './knowledge-acquisition.adapter'
export type { KnowledgeAcquisitionAdapterDeps } from './knowledge-acquisition.adapter'
export { createAcquisitionMonitoringAdapter } from './acquisition-monitoring.adapter'
export type { AcquisitionMonitoringAdapterDeps } from './acquisition-monitoring.adapter'
export { createKnowledgePublicationAdapter } from './knowledge-publication.adapter'
export type { KnowledgePublicationAdapterDeps } from './knowledge-publication.adapter'
export { createCanonicalReferenceAdapter } from './canonical-reference.adapter'
export type { CanonicalReferenceAdapterDeps } from './canonical-reference.adapter'

export const KL_PRODUCT_PUBLICATION_INTERNAL = {
  area: 'internal',
  phase: 'PR-PUB-13' as const,
  status: 'product-publication-runtime-complete' as const,
  wired: true as const,
  reserved: false as const,
  libraryStore: true as const,
  importStore: true as const,
  monitoringStore: true as const,
  publicationStore: true as const,
  historyStore: true as const,
  connectorStore: true as const,
  structuralConnectorProvider: true as const,
  channelMatrixStore: true as const,
  structuralChannelCapabilityProvider: true as const,
  monitoringSurfaceRepository: true as const,
  knowledgeAcquisitionAdapter: true as const,
  acquisitionMonitoringAdapter: true as const,
  knowledgePublicationAdapter: true as const,
  canonicalReferenceAdapter: true as const,
  sql: false as const,
  upload: false as const,
  ocr: false as const,
  storage: false as const,
  processing: false as const,
  parser: false as const,
  acquisitionInternals: false as const,
  foundation: false as const,
  search: false as const,
  intelligence: false as const,
  externalAuth: false as const,
} as const
