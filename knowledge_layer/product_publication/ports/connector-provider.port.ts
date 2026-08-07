/**
 * knowledge_layer/product_publication/ports/connector-provider.port
 *
 * Catálogo estrutural de conectores previstos (PR-PUB-10).
 * Nenhum provider autentica, importa arquivos ou chama APIs externas.
 */

import type { ConnectorDescriptor, ConnectorId } from './public-types'

/**
 * ConnectorProviderPort — fonte estrutural do catálogo builtin.
 * Sem OAuth, sem SDK, sem rede, sem Storage.
 */
export type ConnectorProviderPort = {
  /** Lista descritores estruturais previstos nesta fase. */
  catalog(): readonly ConnectorDescriptor[]

  /** Resolve descritor estrutural por id (ou null se desconhecido). */
  describe(connectorId: ConnectorId): ConnectorDescriptor | null
}
