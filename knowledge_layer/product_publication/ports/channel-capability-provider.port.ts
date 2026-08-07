/**
 * knowledge_layer/product_publication/ports/channel-capability-provider.port
 *
 * Catálogo estrutural de canais / formatos / capabilities (PR-PUB-11).
 * Nenhum provider executa OCR, parser, upload ou processamento.
 */

import type { ChannelMatrixRecord } from './channel-matrix-records'
import type { ChannelId, SupportedFormat } from './public-types'

/**
 * ChannelCapabilityProviderPort — fonte estrutural da matriz builtin.
 * Sem OCR engine, sem parser, sem Storage, sem rede.
 */
export type ChannelCapabilityProviderPort = {
  /** Lista registros estruturais de canais previstos nesta fase. */
  catalog(): readonly ChannelMatrixRecord[]

  /** Resolve registro estrutural por canal (ou null se desconhecido). */
  describe(channelId: ChannelId): ChannelMatrixRecord | null

  /** Catálogo global de formatos estruturais previstos. */
  formats(): readonly SupportedFormat[]
}
