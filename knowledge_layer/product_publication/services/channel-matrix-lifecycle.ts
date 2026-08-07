/**
 * knowledge_layer/product_publication/services/channel-matrix-lifecycle
 *
 * Helpers estruturais da Format & OCR Channel Matrix (PR-PUB-11 · meta PR-PUB-13).
 * Sem OCR engine, parser, upload, sync ou comunicação externa.
 */

import {
  CHANNEL_IDS,
  type ChannelId,
  type ChannelMatrixMetadata,
  type FormatCapabilityMap,
  type SupportedFormat,
  SUPPORTED_FORMATS,
} from '../ports/public-types'

export const FORMAT_CHANNEL_STATUS =
  'product-publication-runtime-complete' as const

export const CHANNEL_MATRIX_META: ChannelMatrixMetadata = {
  wired: true,
  phase: 'PR-PUB-13',
  status: FORMAT_CHANNEL_STATUS,
  connectorFramework: true,
  channelMatrix: true,
  upload: false,
  ocr: false,
  processing: false,
  storage: false,
  parser: false,
  search: false,
  intelligence: false,
  ui: false,
}

const CHANNEL_ID_SET = new Set<string>(CHANNEL_IDS)
const FORMAT_SET = new Set<string>(SUPPORTED_FORMATS)

export function isChannelId(value: string): value is ChannelId {
  return CHANNEL_ID_SET.has(value)
}

export function isSupportedFormat(value: string): value is SupportedFormat {
  return FORMAT_SET.has(value)
}

/** Capabilities sempre com chaves completas; false quando não suportado. */
export function emptyCapabilityMap(): FormatCapabilityMap {
  return {
    upload: false,
    ocr: false,
    metadata: false,
    preview: false,
    versioning: false,
    connector: false,
    processing: false,
  }
}

export function capabilityMap(
  partial: Partial<FormatCapabilityMap>,
): FormatCapabilityMap {
  return {
    ...emptyCapabilityMap(),
    ...partial,
    // Product nunca declara execução de processing nesta fase.
    processing: false,
  }
}

export const FORMAT_LABELS: Record<SupportedFormat, string> = {
  pdf: 'PDF',
  docx: 'Word (DOCX)',
  pptx: 'PowerPoint (PPTX)',
  xlsx: 'Excel (XLSX)',
  txt: 'Plain Text',
  md: 'Markdown',
  html: 'HTML',
  image: 'Image',
  video: 'Video',
  audio: 'Audio',
}
