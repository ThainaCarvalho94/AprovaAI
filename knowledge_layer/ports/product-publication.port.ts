/**
 * knowledge_layer/ports/product-publication.port — contrato público Product Publication (PR-PUB-11).
 *
 * Superfície thin aninhada sob KnowledgeServices.productPublication.
 * Implementação permanece no Product Publication Runtime.
 * Sem upload, Storage, OCR, processing, UI, Search ou Intelligence.
 *
 * Nota: PublicationServicePort aqui é publicação lógica de produto —
 * distinto de Foundation PublicationServicePort (elegibilidade KL-04.4).
 */

import type { ChannelMatrixServicePort } from '../product_publication/ports/channel-matrix.port'
import type { ConnectorServicePort } from '../product_publication/ports/connector.port'
import type { HistoryServicePort } from '../product_publication/ports/history.port'
import type { ImportServicePort } from '../product_publication/ports/import.port'
import type { LibraryServicePort } from '../product_publication/ports/library.port'
import type { MonitoringServicePort } from '../product_publication/ports/monitoring.port'
import type { MonitoringSurfaceServicePort } from '../product_publication/ports/monitoring-surface.port'
import type { PublicationServicePort } from '../product_publication/ports/publication.port'

export type {
  CreateCollectionInput,
  CreateFolderInput,
  LibraryServicePort,
  MoveItemDestination,
  StructuralItemInput,
} from '../product_publication/ports/library.port'
export type { ImportServicePort } from '../product_publication/ports/import.port'
export type { HistoryServicePort } from '../product_publication/ports/history.port'
export type { MonitoringServicePort } from '../product_publication/ports/monitoring.port'
export type { MonitoringSurfaceServicePort } from '../product_publication/ports/monitoring-surface.port'
export type {
  ConnectorPort,
  ConnectorServicePort,
} from '../product_publication/ports/connector.port'
export type {
  ChannelMatrixPort,
  ChannelMatrixServicePort,
} from '../product_publication/ports/channel-matrix.port'
/**
 * Publicação lógica de produto (PR-PUB-06…11).
 * Alias público — Foundation já reserva `PublicationServicePort` (elegibilidade).
 */
export type { PublicationServicePort as ProductLogicalPublicationServicePort } from '../product_publication/ports/publication.port'

/**
 * Fachada pública Product Publication — única sub-porta KS para o BC.
 * Adapters thin; sem orquestrador fulfill (NOT_WIRED permanece interno).
 *
 * `publication` = publicação lógica de produto (ProductLogicalPublicationServicePort).
 * `connectors` = Connector Framework estrutural (PR-PUB-10) — registro apenas.
 * `channelMatrix` = Format & OCR Channel Matrix (PR-PUB-11) — declaração apenas.
 */
export type ProductPublicationServicePort = {
  readonly library: LibraryServicePort
  readonly import: ImportServicePort
  readonly monitoring: MonitoringServicePort
  readonly publication: PublicationServicePort
  readonly history: HistoryServicePort
  readonly monitoringSurface: MonitoringSurfaceServicePort
  readonly connectors: ConnectorServicePort
  readonly channelMatrix: ChannelMatrixServicePort
}
