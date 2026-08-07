/**
 * knowledge_layer/product_publication/services/connector.service
 *
 * PR-PUB-10: Connector Framework — registro estrutural de conectores.
 * Nunca autentica. Nunca importa arquivos. Nunca chama APIs externas.
 * Nunca faz upload, Storage, OCR, processamento, Search ou Intelligence.
 * Todos os conectores permanecem disabled nesta fase.
 */

import type { ConnectorProviderPort } from '../ports/connector-provider.port'
import type { ConnectorRepositoryPort } from '../ports/connector-repository.port'
import type { ConnectorRecord } from '../ports/connector-records'
import type { ConnectorServicePort } from '../ports/connector.port'
import type {
  ConnectorDescriptor,
  ConnectorId,
  ConnectorSummary,
  ConnectorView,
} from '../ports/public-types'
import { KlProductPublicationError } from './errors'
import {
  CONNECTOR_META,
  forceDisabledEnabled,
  forceDisabledStatus,
  isConnectorId,
} from './connector-lifecycle'

export type ConnectorServiceDeps = {
  connectors: ConnectorRepositoryPort
  /** Catálogo estrutural builtin (sem I/O). */
  provider: ConnectorProviderPort
  now?: () => string
}

function invalidInput(op: string, detail: string): never {
  throw new KlProductPublicationError(
    'INVALID_INPUT',
    `ConnectorService.${op}: ${detail}`,
  )
}

function notFound(connectorId: string): never {
  throw new KlProductPublicationError(
    'NOT_FOUND',
    `ConnectorService: conector não encontrado: ${connectorId}`,
  )
}

function buildSummary(rows: readonly ConnectorRecord[]): ConnectorSummary {
  const enabledCount = rows.filter((r) => r.enabled).length
  return {
    total: rows.length,
    enabled_count: enabledCount,
    disabled_count: rows.length - enabledCount,
    empty: rows.length === 0,
    metadata: { ...CONNECTOR_META },
  }
}

function toView(
  record: ConnectorRecord,
  summary: ConnectorSummary | null,
): ConnectorView {
  return {
    connector_id: record.connector_id,
    label: record.label,
    capabilities: [...record.capabilities],
    status: record.status,
    enabled: record.enabled,
    channel_hint: record.channel_hint,
    reason: record.reason,
    registered_at: record.registered_at,
    empty: false,
    summary,
    metadata: { ...CONNECTOR_META },
  }
}

export function createConnectorService(
  deps: ConnectorServiceDeps,
): ConnectorServicePort {
  const repo = deps.connectors
  const provider = deps.provider
  const now = deps.now ?? (() => new Date().toISOString())

  async function ensureBootstrapped(): Promise<void> {
    const existing = await repo.listConnectors()
    if (existing.length > 0) return
    const stamp = now()
    for (const descriptor of provider.catalog()) {
      await repo.saveConnector({
        connector_id: descriptor.connector_id,
        label: descriptor.label,
        capabilities: [...descriptor.capabilities],
        status: forceDisabledStatus(descriptor.status),
        enabled: forceDisabledEnabled(descriptor.enabled),
        registered_at: stamp,
        updated_at: stamp,
        channel_hint: descriptor.channel_hint,
        reason: descriptor.reason,
      })
    }
  }

  async function registerConnector(
    descriptor: ConnectorDescriptor,
  ): Promise<ConnectorView> {
    if (!descriptor?.connector_id || !isConnectorId(descriptor.connector_id)) {
      return invalidInput(
        'registerConnector',
        'connector_id estrutural inválido ou ausente',
      )
    }
    if (!descriptor.label?.trim()) {
      return invalidInput('registerConnector', 'label é obrigatório')
    }

    await ensureBootstrapped()
    const stamp = now()
    const previous = await repo.getConnector(descriptor.connector_id)
    const record: ConnectorRecord = {
      connector_id: descriptor.connector_id,
      label: descriptor.label.trim(),
      capabilities: [...(descriptor.capabilities ?? [])],
      status: forceDisabledStatus(descriptor.status),
      enabled: forceDisabledEnabled(descriptor.enabled),
      registered_at: previous?.registered_at ?? stamp,
      updated_at: stamp,
      channel_hint: descriptor.channel_hint ?? null,
      reason:
        descriptor.reason ??
        'structural-only; disabled by default (PR-PUB-10)',
    }
    await repo.saveConnector(record)
    return buildConnectorView(descriptor.connector_id)
  }

  async function buildConnectorView(
    connectorId: ConnectorId,
  ): Promise<ConnectorView> {
    if (!connectorId || !isConnectorId(connectorId)) {
      return invalidInput(
        'buildConnectorView',
        'connector_id estrutural inválido ou ausente',
      )
    }
    await ensureBootstrapped()
    const record = await repo.getConnector(connectorId)
    if (!record) return notFound(connectorId)
    const all = await repo.listConnectors()
    return toView(record, buildSummary(all))
  }

  async function resolveConnector(
    connectorId: ConnectorId,
  ): Promise<ConnectorView> {
    if (!connectorId || !isConnectorId(connectorId)) {
      return invalidInput(
        'resolveConnector',
        'connector_id estrutural inválido ou ausente',
      )
    }
    return buildConnectorView(connectorId)
  }

  async function listConnectors(): Promise<readonly ConnectorView[]> {
    await ensureBootstrapped()
    const rows = await repo.listConnectors()
    const summary = buildSummary(rows)
    return rows.map((row) => toView(row, summary))
  }

  async function isConnectorEnabled(
    connectorId: ConnectorId,
  ): Promise<boolean> {
    if (!connectorId || !isConnectorId(connectorId)) {
      return invalidInput(
        'isConnectorEnabled',
        'connector_id estrutural inválido ou ausente',
      )
    }
    await ensureBootstrapped()
    const record = await repo.getConnector(connectorId)
    if (!record) return notFound(connectorId)
    // Framework: enabled permanece false nesta PR.
    return record.enabled === true
  }

  return {
    registerConnector,
    resolveConnector,
    listConnectors,
    isConnectorEnabled,
    buildConnectorView,
  }
}
