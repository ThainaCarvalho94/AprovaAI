/**
 * knowledge_layer/product_publication/ports/connector-read.port
 *
 * Leitura estrutural do Connector Framework (PR-PUB-10).
 * Sem SQL, sem Storage, sem comunicação externa.
 */

import type { ConnectorRecord } from './connector-records'
import type { ConnectorId } from './public-types'

export type ConnectorReadPort = {
  getConnector(connectorId: ConnectorId): Promise<ConnectorRecord | null>

  listConnectors(): Promise<readonly ConnectorRecord[]>

  isRegistered(connectorId: ConnectorId): Promise<boolean>
}
