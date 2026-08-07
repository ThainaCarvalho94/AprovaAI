/**
 * knowledge_layer/product_publication/internal/structural-channel-capability-provider
 *
 * Catálogo estrutural da Format & OCR Channel Matrix (PR-PUB-11).
 * Sem OCR engine, sem parser, sem upload, sem Storage, sem rede.
 */

import type { ChannelCapabilityProviderPort } from '../ports/channel-capability-provider.port'
import type { ChannelMatrixRecord } from '../ports/channel-matrix-records'
import {
  CHANNEL_IDS,
  SUPPORTED_FORMATS,
  type ChannelId,
  type FormatCapabilityMap,
  type SupportedFormat,
} from '../ports/public-types'

type BuiltinSpec = {
  label: string
  formats: readonly SupportedFormat[]
  capabilities: FormatCapabilityMap
}

function freezeCapabilities(
  capabilities: FormatCapabilityMap,
): FormatCapabilityMap {
  return {
    ...capabilities,
    processing: false,
  }
}

/** Formatos de documentos / mídia para canais de intake. */
const INTAKE_FORMATS: readonly SupportedFormat[] = [
  'pdf',
  'docx',
  'pptx',
  'xlsx',
  'txt',
  'md',
  'html',
  'image',
  'video',
  'audio',
]

const BUILTIN: Record<ChannelId, BuiltinSpec> = {
  manual: {
    label: 'Manual Upload',
    formats: INTAKE_FORMATS,
    capabilities: {
      upload: true,
      ocr: true,
      metadata: true,
      preview: true,
      versioning: true,
      connector: false,
      processing: false,
    },
  },
  drag_drop: {
    label: 'Drag & Drop',
    formats: INTAKE_FORMATS,
    capabilities: {
      upload: true,
      ocr: true,
      metadata: true,
      preview: true,
      versioning: true,
      connector: false,
      processing: false,
    },
  },
  batch: {
    label: 'Batch Import',
    formats: INTAKE_FORMATS,
    capabilities: {
      upload: true,
      ocr: true,
      metadata: true,
      preview: true,
      versioning: true,
      connector: false,
      processing: false,
    },
  },
  connector: {
    label: 'Connector Channel',
    formats: INTAKE_FORMATS,
    capabilities: {
      upload: true,
      ocr: true,
      metadata: true,
      preview: true,
      versioning: true,
      connector: true,
      processing: false,
    },
  },
  url: {
    label: 'URL Reference',
    formats: ['html', 'txt', 'md'],
    capabilities: {
      upload: false,
      ocr: false,
      metadata: true,
      preview: true,
      versioning: false,
      connector: false,
      processing: false,
    },
  },
  youtube: {
    label: 'YouTube',
    formats: ['video'],
    capabilities: {
      upload: false,
      ocr: false,
      metadata: true,
      preview: true,
      versioning: false,
      connector: false,
      processing: false,
    },
  },
}

function describeBuiltin(channelId: ChannelId): ChannelMatrixRecord {
  const spec = BUILTIN[channelId]
  return {
    channel_id: channelId,
    label: spec.label,
    capabilities: freezeCapabilities(spec.capabilities),
    supported_formats: [...spec.formats],
  }
}

export function createStructuralChannelCapabilityProvider(): ChannelCapabilityProviderPort {
  return {
    catalog(): readonly ChannelMatrixRecord[] {
      return CHANNEL_IDS.map(describeBuiltin)
    },

    describe(channelId: ChannelId): ChannelMatrixRecord | null {
      if (!(channelId in BUILTIN)) return null
      return describeBuiltin(channelId)
    },

    formats(): readonly SupportedFormat[] {
      return [...SUPPORTED_FORMATS]
    },
  }
}
