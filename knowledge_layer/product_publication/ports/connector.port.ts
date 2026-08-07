/**
 * knowledge_layer/product_publication/ports/connector.port
 *
 * Contrato Connector Framework de produto (PR-PUB-10).
 * Framework registra conectores e contratos — nunca integra externamente.
 * Sem auth, upload, sync, Storage, OCR, Search, Intelligence ou UI.
 */

import type {
  ConnectorDescriptor,
  ConnectorId,
  ConnectorView,
} from './public-types'

/**
 * ConnectorServicePort — API do Connector Framework.
 *
 * Fluxo: registerConnector → resolveConnector → listConnectors →
 * buildConnectorView → ConnectorView.
 */
export type ConnectorServicePort = {
  /**
   * Registra (ou atualiza) um descritor estrutural.
   * Nesta fase força `enabled: false` / `status: disabled`.
   */
  registerConnector(descriptor: ConnectorDescriptor): Promise<ConnectorView>

  /** Resolve conector registrado por id. */
  resolveConnector(connectorId: ConnectorId): Promise<ConnectorView>

  /** Enumera todos os conectores registrados. */
  listConnectors(): Promise<readonly ConnectorView[]>

  /** Indica se o conector está habilitado (sempre false por padrão nesta PR). */
  isConnectorEnabled(connectorId: ConnectorId): Promise<boolean>

  /** Constrói ConnectorView a partir do registro estrutural. */
  buildConnectorView(connectorId: ConnectorId): Promise<ConnectorView>
}

/** Alias explícito do contrato de serviço. */
export type ConnectorPort = ConnectorServicePort
