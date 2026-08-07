/**
 * knowledge_layer/acquisition/internal/in-memory-channel-registry
 *
 * Registro estrutural dos intake channels (PR-KA-02).
 * Sem upload físico, sem storage, sem I/O.
 */

import type { AcquisitionChannelPort } from '../ports/acquisition-channel.port'
import {
  ACQUISITION_INTAKE_CHANNELS,
  type AcquisitionChannel,
} from '../ports/public-types'

const CHANNEL_SET = new Set<AcquisitionChannel>(ACQUISITION_INTAKE_CHANNELS)

export function createStructuralAcquisitionChannelRegistry(): AcquisitionChannelPort {
  return {
    async listChannels(): Promise<readonly AcquisitionChannel[]> {
      return ACQUISITION_INTAKE_CHANNELS
    },

    async isRegistered(channel: AcquisitionChannel): Promise<boolean> {
      return CHANNEL_SET.has(channel)
    },
  }
}
