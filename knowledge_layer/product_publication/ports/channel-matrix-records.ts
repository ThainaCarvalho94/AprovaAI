/**
 * knowledge_layer/product_publication/ports/channel-matrix-records
 *
 * Records conceituais da Format & OCR Channel Matrix (PR-PUB-11).
 * Somente declaração estrutural — sem SQL, Storage, parser, OCR ou upload.
 */

import type {
  ChannelId,
  FormatCapabilityMap,
  SupportedFormat,
} from './public-types'

/** Registro estrutural de um canal na matriz (repositório in-memory). */
export type ChannelMatrixRecord = {
  channel_id: ChannelId
  label: string
  capabilities: FormatCapabilityMap
  supported_formats: readonly SupportedFormat[]
}
