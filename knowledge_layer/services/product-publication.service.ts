/**
 * knowledge_layer/services/product-publication.service — ProductPublicationService público (PR-PUB-11).
 *
 * Thin adapter: expõe Product Publication Runtime via Knowledge Services.
 * Sem regras de domínio. Sem repositories / providers / createProductPublicationRuntime.
 */

import type {
  ChannelMatrixServicePort,
  ConnectorServicePort,
  HistoryServicePort,
  ImportServicePort,
  LibraryServicePort,
  MonitoringServicePort,
  MonitoringSurfaceServicePort,
  ProductLogicalPublicationServicePort,
  ProductPublicationServicePort,
} from '../ports/product-publication.port'

export type ProductPublicationServiceDeps = {
  runtime: {
    library: LibraryServicePort
    import: ImportServicePort
    monitoring: MonitoringServicePort
    publication: ProductLogicalPublicationServicePort
    history: HistoryServicePort
    monitoringSurface: MonitoringSurfaceServicePort
    connectors: ConnectorServicePort
    channelMatrix: ChannelMatrixServicePort
  }
}

/**
 * Factory pública thin: mapeia runtime → superfície aninhada kl.productPublication.*.
 * Nenhuma lógica adicional.
 */
export function createProductPublicationService(
  deps: ProductPublicationServiceDeps,
): ProductPublicationServicePort {
  return {
    library: deps.runtime.library,
    import: deps.runtime.import,
    monitoring: deps.runtime.monitoring,
    publication: deps.runtime.publication,
    history: deps.runtime.history,
    monitoringSurface: deps.runtime.monitoringSurface,
    connectors: deps.runtime.connectors,
    channelMatrix: deps.runtime.channelMatrix,
  }
}
