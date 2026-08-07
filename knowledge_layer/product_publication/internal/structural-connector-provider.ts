/**
 * knowledge_layer/product_publication/internal/structural-connector-provider
 *
 * Catálogo estrutural dos conectores previstos (PR-PUB-10).
 * Sem OAuth, sem SDK, sem rede, sem Storage, sem upload.
 */

import type { ConnectorProviderPort } from '../ports/connector-provider.port'
import {
  CONNECTOR_IDS,
  type ConnectorCapability,
  type ConnectorDescriptor,
  type ConnectorId,
} from '../ports/public-types'

type BuiltinSpec = {
  label: string
  capabilities: readonly ConnectorCapability[]
  channel_hint: string | null
}

const BUILTIN: Record<ConnectorId, BuiltinSpec> = {
  google_drive: {
    label: 'Google Drive',
    capabilities: ['register', 'resolve', 'list', 'import_intent', 'cloud_intent'],
    channel_hint: 'connector',
  },
  onedrive: {
    label: 'OneDrive',
    capabilities: ['register', 'resolve', 'list', 'import_intent', 'cloud_intent'],
    channel_hint: 'connector',
  },
  dropbox: {
    label: 'Dropbox',
    capabilities: ['register', 'resolve', 'list', 'import_intent', 'cloud_intent'],
    channel_hint: 'connector',
  },
  sharepoint: {
    label: 'SharePoint',
    capabilities: ['register', 'resolve', 'list', 'import_intent', 'cloud_intent'],
    channel_hint: 'connector',
  },
  gmail: {
    label: 'Gmail',
    capabilities: ['register', 'resolve', 'list', 'email_intent'],
    channel_hint: 'connector',
  },
  outlook: {
    label: 'Outlook',
    capabilities: ['register', 'resolve', 'list', 'email_intent'],
    channel_hint: 'connector',
  },
  manual: {
    label: 'Manual',
    capabilities: ['register', 'resolve', 'list', 'manual_intake', 'import_intent'],
    channel_hint: 'manual',
  },
  drag_drop: {
    label: 'Drag & Drop',
    capabilities: ['register', 'resolve', 'list', 'manual_intake', 'import_intent'],
    channel_hint: 'drag_drop',
  },
  batch: {
    label: 'Batch',
    capabilities: ['register', 'resolve', 'list', 'batch_intake', 'import_intent'],
    channel_hint: 'batch',
  },
}

function describeBuiltin(connectorId: ConnectorId): ConnectorDescriptor {
  const spec = BUILTIN[connectorId]
  return {
    connector_id: connectorId,
    label: spec.label,
    capabilities: spec.capabilities,
    status: 'disabled',
    enabled: false,
    channel_hint: spec.channel_hint,
    reason: 'structural-only; disabled by default (PR-PUB-10)',
  }
}

export function createStructuralConnectorProvider(): ConnectorProviderPort {
  return {
    catalog(): readonly ConnectorDescriptor[] {
      return CONNECTOR_IDS.map(describeBuiltin)
    },

    describe(connectorId: ConnectorId): ConnectorDescriptor | null {
      if (!(connectorId in BUILTIN)) return null
      return describeBuiltin(connectorId)
    },
  }
}
