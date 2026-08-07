/**
 * knowledge_layer/product_publication/ports/channel-matrix-read.port
 *
 * Leitura estrutural da Format & OCR Channel Matrix (PR-PUB-11).
 * Sem SQL, sem Storage, sem parser, sem OCR, sem upload.
 */

import type { ChannelMatrixRecord } from './channel-matrix-records'
import type { ChannelId } from './public-types'

export type ChannelMatrixReadPort = {
  getChannel(channelId: ChannelId): Promise<ChannelMatrixRecord | null>

  listChannels(): Promise<readonly ChannelMatrixRecord[]>

  isRegistered(channelId: ChannelId): Promise<boolean>
}
