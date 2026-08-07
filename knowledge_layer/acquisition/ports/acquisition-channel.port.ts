/**
 * knowledge_layer/acquisition/ports/acquisition-channel.port — contrato de canais.
 *
 * Canais estruturais de intake. Sem upload físico, sem storage, sem I/O.
 */

import type { AcquisitionChannel } from './public-types'

export type AcquisitionChannelPort = {
  /** Lista canais estruturais registrados nesta fase. */
  listChannels(): Promise<readonly AcquisitionChannel[]>

  /** Verifica se o canal está registrado como intake válido. */
  isRegistered(channel: AcquisitionChannel): Promise<boolean>
}
