/**
 * knowledge_layer/product_publication/ports/connector-write.port
 *
 * Escrita estrutural do Connector Framework (PR-PUB-10).
 * Registra descritores apenas — sem auth, upload, sync ou I/O externo.
 */

import type { ConnectorRecord } from './connector-records'

export type ConnectorWritePort = {
  /** Persiste (ou substitui) o registro estrutural do conector. */
  saveConnector(connector: ConnectorRecord): Promise<void>
}
