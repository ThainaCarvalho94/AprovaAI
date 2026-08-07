/**
 * knowledge_layer/product_publication/internal/in-memory-connector-store
 *
 * Store em memória do Connector Framework (PR-PUB-10).
 * Registro estrutural apenas — sem SQL, Storage, auth ou I/O externo.
 */

import type { ConnectorRepositoryPort } from '../ports/connector-repository.port'
import type { ConnectorRecord } from '../ports/connector-records'
import type { ConnectorId } from '../ports/public-types'

function cloneRecord(row: ConnectorRecord): ConnectorRecord {
  return {
    ...row,
    capabilities: [...row.capabilities],
  }
}

export function createInMemoryConnectorStore(): ConnectorRepositoryPort {
  const byId = new Map<ConnectorId, ConnectorRecord>()

  return {
    async getConnector(
      connectorId: ConnectorId,
    ): Promise<ConnectorRecord | null> {
      const row = byId.get(connectorId)
      return row ? cloneRecord(row) : null
    },

    async listConnectors(): Promise<readonly ConnectorRecord[]> {
      return [...byId.values()].map(cloneRecord)
    },

    async isRegistered(connectorId: ConnectorId): Promise<boolean> {
      return byId.has(connectorId)
    },

    async saveConnector(connector: ConnectorRecord): Promise<void> {
      byId.set(connector.connector_id, cloneRecord(connector))
    },
  }
}
