/**
 * knowledge_layer/product_publication/internal/in-memory-channel-matrix-store
 *
 * Store em memória da Format & OCR Channel Matrix (PR-PUB-11).
 * Seed estrutural apenas — sem SQL, Storage, parser, OCR ou upload.
 */

import type { ChannelMatrixRepositoryPort } from '../ports/channel-matrix-repository.port'
import type { ChannelMatrixRecord } from '../ports/channel-matrix-records'
import type { ChannelId } from '../ports/public-types'

function cloneRecord(row: ChannelMatrixRecord): ChannelMatrixRecord {
  return {
    ...row,
    capabilities: { ...row.capabilities },
    supported_formats: [...row.supported_formats],
  }
}

/**
 * Store read-only seedado a partir do catálogo estrutural.
 * Sem Write de domínio — matriz declarativa fixa nesta fase.
 */
export function createInMemoryChannelMatrixStore(
  seed: readonly ChannelMatrixRecord[] = [],
): ChannelMatrixRepositoryPort {
  const byId = new Map<ChannelId, ChannelMatrixRecord>()
  for (const row of seed) {
    byId.set(row.channel_id, cloneRecord(row))
  }

  return {
    async getChannel(
      channelId: ChannelId,
    ): Promise<ChannelMatrixRecord | null> {
      const row = byId.get(channelId)
      return row ? cloneRecord(row) : null
    },

    async listChannels(): Promise<readonly ChannelMatrixRecord[]> {
      return [...byId.values()].map(cloneRecord)
    },

    async isRegistered(channelId: ChannelId): Promise<boolean> {
      return byId.has(channelId)
    },
  }
}
