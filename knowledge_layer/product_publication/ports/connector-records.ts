/**
 * knowledge_layer/product_publication/ports/connector-records
 *
 * Records conceituais do Connector Framework (PR-PUB-10).
 * Somente registro estrutural — sem SQL, Storage, auth ou I/O externo.
 */

import type {
  ConnectorCapability,
  ConnectorId,
  ConnectorStatus,
} from './public-types'

/** Registro estrutural de um conector no repositório in-memory. */
export type ConnectorRecord = {
  connector_id: ConnectorId
  label: string
  capabilities: readonly ConnectorCapability[]
  status: ConnectorStatus
  /** Sempre false nesta fase (PR-PUB-10). */
  enabled: boolean
  registered_at: string
  updated_at: string
  /** Canal de intenção associado (manual / drag_drop / batch / connector). */
  channel_hint: string | null
  reason: string | null
}
