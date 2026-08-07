/**
 * knowledge_layer/product_publication/ports/connector-repository.port
 *
 * Port de repositório conceitual do Connector Framework (PR-PUB-10).
 * Combina leitura + escrita estrutural. Implementação in-memory apenas.
 * Sem SQL, sem Storage, sem providers externos.
 */

import type { ConnectorReadPort } from './connector-read.port'
import type { ConnectorWritePort } from './connector-write.port'

export type { ConnectorReadPort } from './connector-read.port'
export type { ConnectorWritePort } from './connector-write.port'
export type { ConnectorRecord } from './connector-records'

/** Repositório conceitual = Read + Write (in-memory). */
export type ConnectorRepositoryPort = ConnectorReadPort & ConnectorWritePort
