/**
 * knowledge_layer/product_publication/services/channel-matrix.service
 *
 * PR-PUB-11: Format & OCR Channel Matrix — declaração estrutural.
 * Nunca executa OCR. Nunca faz parse. Nunca faz upload.
 * Nunca processa. Nunca chama Search ou Intelligence.
 */

import type { ChannelCapabilityProviderPort } from '../ports/channel-capability-provider.port'
import type { ChannelMatrixRepositoryPort } from '../ports/channel-matrix-repository.port'
import type { ChannelMatrixRecord } from '../ports/channel-matrix-records'
import type { ChannelMatrixServicePort } from '../ports/channel-matrix.port'
import type {
  ChannelCapabilityView,
  ChannelId,
  ChannelMatrixView,
  ChannelSummary,
  FormatCapabilityMap,
  SupportedFormat,
  SupportedFormatView,
} from '../ports/public-types'
import { KlProductPublicationError } from './errors'
import {
  CHANNEL_MATRIX_META,
  FORMAT_LABELS,
  emptyCapabilityMap,
  isChannelId,
} from './channel-matrix-lifecycle'

export type ChannelMatrixServiceDeps = {
  matrix: ChannelMatrixRepositoryPort
  /** Catálogo estrutural builtin (sem I/O / sem OCR). */
  provider: ChannelCapabilityProviderPort
}

function invalidInput(op: string, detail: string): never {
  throw new KlProductPublicationError(
    'INVALID_INPUT',
    `ChannelMatrixService.${op}: ${detail}`,
  )
}

function notFound(channelId: string): never {
  throw new KlProductPublicationError(
    'NOT_FOUND',
    `ChannelMatrixService: canal não encontrado: ${channelId}`,
  )
}

function buildSummary(
  channels: readonly ChannelMatrixRecord[],
  formats: readonly SupportedFormat[],
): ChannelSummary {
  return {
    total_channels: channels.length,
    total_formats: formats.length,
    empty: channels.length === 0,
    metadata: { ...CHANNEL_MATRIX_META },
  }
}

function formatCapabilitiesFor(
  format: SupportedFormat,
  channelRows: readonly ChannelMatrixRecord[],
): FormatCapabilityMap {
  const supporting = channelRows.filter((row) =>
    row.supported_formats.includes(format),
  )
  if (supporting.length === 0) return emptyCapabilityMap()

  // União declarativa: true se algum canal suporte declarar a capability.
  return {
    upload: supporting.some((r) => r.capabilities.upload),
    ocr: format === 'image' && supporting.some((r) => r.capabilities.ocr),
    metadata: supporting.some((r) => r.capabilities.metadata),
    preview: supporting.some((r) => r.capabilities.preview),
    versioning: supporting.some((r) => r.capabilities.versioning),
    connector: supporting.some((r) => r.capabilities.connector),
    processing: false,
  }
}

function toFormatView(
  format: SupportedFormat,
  channelRows: readonly ChannelMatrixRecord[],
): SupportedFormatView {
  const channel_ids = channelRows
    .filter((row) => row.supported_formats.includes(format))
    .map((row) => row.channel_id)
  return {
    format,
    label: FORMAT_LABELS[format],
    channel_ids,
    capabilities: formatCapabilitiesFor(format, channelRows),
    empty: channel_ids.length === 0,
    metadata: { ...CHANNEL_MATRIX_META },
  }
}

function toCapabilityView(record: ChannelMatrixRecord): ChannelCapabilityView {
  return {
    channel_id: record.channel_id,
    capabilities: { ...record.capabilities, processing: false },
    ocr_declarative_only: true,
    metadata: { ...CHANNEL_MATRIX_META },
  }
}

function toMatrixView(
  record: ChannelMatrixRecord,
  allChannels: readonly ChannelMatrixRecord[],
  allFormats: readonly SupportedFormat[],
): ChannelMatrixView {
  const formatViews = record.supported_formats.map((format) =>
    toFormatView(format, allChannels),
  )
  return {
    channel_id: record.channel_id,
    label: record.label,
    capabilities: toCapabilityView(record),
    supported_formats: formatViews,
    summary: buildSummary(allChannels, allFormats),
    empty: formatViews.length === 0,
    metadata: { ...CHANNEL_MATRIX_META },
  }
}

export function createChannelMatrixService(
  deps: ChannelMatrixServiceDeps,
): ChannelMatrixServicePort {
  const repo = deps.matrix
  const provider = deps.provider

  async function resolveCapabilities(
    channelId: ChannelId,
  ): Promise<ChannelCapabilityView> {
    if (!channelId || !isChannelId(channelId)) {
      return invalidInput(
        'resolveCapabilities',
        'channel_id estrutural inválido ou ausente',
      )
    }
    const record = await repo.getChannel(channelId)
    if (!record) return notFound(channelId)
    return toCapabilityView(record)
  }

  async function resolveSupportedFormats(
    channelId: ChannelId,
  ): Promise<readonly SupportedFormatView[]> {
    if (!channelId || !isChannelId(channelId)) {
      return invalidInput(
        'resolveSupportedFormats',
        'channel_id estrutural inválido ou ausente',
      )
    }
    const record = await repo.getChannel(channelId)
    if (!record) return notFound(channelId)
    const all = await repo.listChannels()
    return record.supported_formats.map((format) => toFormatView(format, all))
  }

  async function buildChannelMatrix(
    channelId: ChannelId,
  ): Promise<ChannelMatrixView> {
    if (!channelId || !isChannelId(channelId)) {
      return invalidInput(
        'buildChannelMatrix',
        'channel_id estrutural inválido ou ausente',
      )
    }
    const record = await repo.getChannel(channelId)
    if (!record) return notFound(channelId)
    const all = await repo.listChannels()
    const formats = provider.formats()
    return toMatrixView(record, all, formats)
  }

  async function resolveChannel(
    channelId: ChannelId,
  ): Promise<ChannelMatrixView> {
    if (!channelId || !isChannelId(channelId)) {
      return invalidInput(
        'resolveChannel',
        'channel_id estrutural inválido ou ausente',
      )
    }
    return buildChannelMatrix(channelId)
  }

  async function listSupportedFormats(): Promise<
    readonly SupportedFormatView[]
  > {
    const all = await repo.listChannels()
    return provider.formats().map((format) => toFormatView(format, all))
  }

  return {
    resolveChannel,
    resolveCapabilities,
    resolveSupportedFormats,
    buildChannelMatrix,
    listSupportedFormats,
  }
}
