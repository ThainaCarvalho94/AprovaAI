/**
 * knowledge_layer/product_publication/services/connector-lifecycle
 *
 * Helpers estruturais do Connector Framework (PR-PUB-10 · meta PR-PUB-13).
 * Sem autenticação, upload, sync ou comunicação externa.
 */

import {
  CONNECTOR_IDS,
  type ConnectorId,
  type ConnectorMetadata,
  type ConnectorStatus,
} from '../ports/public-types'

/** Status de fase do Product Publication Runtime (preserva connectorFramework). */
export const CONNECTOR_FRAMEWORK_STATUS =
  'product-publication-runtime-complete' as const

export const CONNECTOR_META: ConnectorMetadata = {
  wired: true,
  phase: 'PR-PUB-13',
  status: CONNECTOR_FRAMEWORK_STATUS,
  connectorFramework: true,
  channelMatrix: true,
  enabled: false,
  external: false,
  auth: false,
  upload: false,
  processing: false,
  storage: false,
  search: false,
  intelligence: false,
  ui: false,
}

const CONNECTOR_ID_SET = new Set<string>(CONNECTOR_IDS)

export function isConnectorId(value: string): value is ConnectorId {
  return CONNECTOR_ID_SET.has(value)
}

/** Nesta fase todos os conectores permanecem disabled. */
export function forceDisabledStatus(
  _requested?: ConnectorStatus,
): ConnectorStatus {
  return 'disabled'
}

export function forceDisabledEnabled(_requested?: boolean): false {
  return false
}
