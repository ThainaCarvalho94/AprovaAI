/**
 * knowledge_layer/product_publication/factories — composição do Product Publication Runtime.
 *
 * PR-PUB-11: compõe LibraryService + ImportService + MonitoringService +
 * PublicationService + HistoryService + MonitoringSurfaceService + ConnectorService +
 * ChannelMatrixService.
 * ProductPublication (orquestrador) permanece NOT_WIRED.
 * Consumido pela porta pública via createKnowledgeServices.
 * Sem SQL. Sem upload físico. Sem regras além da composição.
 * Applications NÃO importam este diretório — usam `@/knowledge_layer`.
 */

import {
  createKnowledgeServices,
  type KnowledgeServices,
} from '@/knowledge_layer'

import { createAcquisitionMonitoringAdapter } from '../internal/acquisition-monitoring.adapter'
import { createCanonicalReferenceAdapter } from '../internal/canonical-reference.adapter'
import { createInMemoryChannelMatrixStore } from '../internal/in-memory-channel-matrix-store'
import { createInMemoryConnectorStore } from '../internal/in-memory-connector-store'
import { createInMemoryHistoryStore } from '../internal/in-memory-history-store'
import { createInMemoryImportStore } from '../internal/in-memory-import-store'
import { createInMemoryLibraryStore } from '../internal/in-memory-library-store'
import { createInMemoryMonitoringStore } from '../internal/in-memory-monitoring-store'
import { createInMemoryPublicationStore } from '../internal/in-memory-publication-store'
import { createKnowledgeAcquisitionAdapter } from '../internal/knowledge-acquisition.adapter'
import { createKnowledgePublicationAdapter } from '../internal/knowledge-publication.adapter'
import { createMonitoringSurfaceRepository } from '../internal/monitoring-surface-repository'
import { createStructuralChannelCapabilityProvider } from '../internal/structural-channel-capability-provider'
import { createStructuralConnectorProvider } from '../internal/structural-connector-provider'
import type { ProductPublicationRuntimeServices } from '../ports'
import type { AcquisitionMonitoringPort } from '../ports/acquisition-monitoring.port'
import type { CanonicalReferencePort } from '../ports/canonical-reference.port'
import type { ChannelCapabilityProviderPort } from '../ports/channel-capability-provider.port'
import type { ChannelMatrixRepositoryPort } from '../ports/channel-matrix-repository.port'
import type { ConnectorProviderPort } from '../ports/connector-provider.port'
import type { ConnectorRepositoryPort } from '../ports/connector-repository.port'
import type { HistoryRepositoryPort } from '../ports/history-repository.port'
import type { ImportRepositoryPort } from '../ports/import-repository.port'
import type { KnowledgeAcquisitionPort } from '../ports/knowledge-acquisition.port'
import type { KnowledgePublicationPort } from '../ports/knowledge-publication.port'
import type { LibraryRepositoryPort } from '../ports/library-repository.port'
import type { MonitoringRepositoryPort } from '../ports/monitoring-repository.port'
import type { MonitoringSurfaceRepositoryPort } from '../ports/monitoring-surface-repository.port'
import type { PublicationRepositoryPort } from '../ports/publication-repository.port'
import {
  createChannelMatrixService,
  createConnectorService,
  createHistoryService,
  createImportService,
  createLibraryService,
  createMonitoringService,
  createMonitoringSurfaceService,
  createProductPublicationService,
  createPublicationService,
} from '../services'

/** Dependências opcionais — defaults em memória + KS (sem I/O externo). */
export type ProductPublicationRuntimeDeps = {
  libraryStore?: LibraryRepositoryPort
  importStore?: ImportRepositoryPort
  monitoringStore?: MonitoringRepositoryPort
  publicationStore?: PublicationRepositoryPort
  historyStore?: HistoryRepositoryPort
  monitoringSurfaceStore?: MonitoringSurfaceRepositoryPort
  connectorStore?: ConnectorRepositoryPort
  connectorProvider?: ConnectorProviderPort
  channelMatrixStore?: ChannelMatrixRepositoryPort
  channelCapabilityProvider?: ChannelCapabilityProviderPort
  acquisition?: KnowledgeAcquisitionPort
  acquisitionMonitoring?: AcquisitionMonitoringPort
  knowledgePublication?: KnowledgePublicationPort
  canonicalReference?: CanonicalReferencePort
  knowledgeServices?: KnowledgeServices
  createId?: () => string
  now?: () => string
}

/**
 * Factory estrutural: compõe o bundle interno do Product Publication Runtime.
 * Library + Import + Monitoring + Publication + History + MonitoringSurface +
 * Connector Framework + Channel Matrix wired (PR-PUB-11).
 * Adapters KS compartilham a mesma instância quando defaults.
 */
export function createProductPublicationRuntime(
  deps: ProductPublicationRuntimeDeps = {},
): ProductPublicationRuntimeServices {
  const libraryStore = deps.libraryStore ?? createInMemoryLibraryStore()
  const importStore = deps.importStore ?? createInMemoryImportStore()
  const monitoringStore =
    deps.monitoringStore ?? createInMemoryMonitoringStore()
  const publicationStore =
    deps.publicationStore ?? createInMemoryPublicationStore()
  const historyStore = deps.historyStore ?? createInMemoryHistoryStore()
  const connectorStore = deps.connectorStore ?? createInMemoryConnectorStore()
  const connectorProvider =
    deps.connectorProvider ?? createStructuralConnectorProvider()
  const channelCapabilityProvider =
    deps.channelCapabilityProvider ??
    createStructuralChannelCapabilityProvider()
  const channelMatrixStore =
    deps.channelMatrixStore ??
    createInMemoryChannelMatrixStore(channelCapabilityProvider.catalog())
  const sharedKs =
    deps.knowledgeServices ??
    (deps.acquisition &&
    deps.acquisitionMonitoring &&
    deps.knowledgePublication &&
    deps.canonicalReference
      ? undefined
      : createKnowledgeServices())
  const acquisition =
    deps.acquisition ??
    createKnowledgeAcquisitionAdapter({
      knowledgeServices: sharedKs,
    })
  const acquisitionMonitoring =
    deps.acquisitionMonitoring ??
    createAcquisitionMonitoringAdapter({
      knowledgeServices: sharedKs,
    })
  const knowledgePublication =
    deps.knowledgePublication ??
    createKnowledgePublicationAdapter({
      knowledgeServices: sharedKs,
    })
  const canonicalReference =
    deps.canonicalReference ??
    createCanonicalReferenceAdapter({
      knowledgeServices: sharedKs,
    })
  const monitoringSurfaceStore =
    deps.monitoringSurfaceStore ??
    createMonitoringSurfaceRepository({
      monitoring: monitoringStore,
      publications: publicationStore,
    })

  return {
    productPublication: createProductPublicationService(),
    library: createLibraryService({
      library: libraryStore,
      createId: deps.createId,
      now: deps.now,
    }),
    import: createImportService({
      imports: importStore,
      acquisition,
      createId: deps.createId,
      now: deps.now,
    }),
    publication: createPublicationService({
      publications: publicationStore,
      acquisition: knowledgePublication,
      createId: deps.createId,
      now: deps.now,
    }),
    history: createHistoryService({
      history: historyStore,
      publications: publicationStore,
      canonical: canonicalReference,
      createId: deps.createId,
      now: deps.now,
    }),
    monitoring: createMonitoringService({
      monitoring: monitoringStore,
      acquisition: acquisitionMonitoring,
      createId: deps.createId,
      now: deps.now,
    }),
    monitoringSurface: createMonitoringSurfaceService({
      surface: monitoringSurfaceStore,
      acquisition: acquisitionMonitoring,
    }),
    connectors: createConnectorService({
      connectors: connectorStore,
      provider: connectorProvider,
      now: deps.now,
    }),
    channelMatrix: createChannelMatrixService({
      matrix: channelMatrixStore,
      provider: channelCapabilityProvider,
    }),
  }
}
