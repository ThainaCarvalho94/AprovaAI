/**
 * knowledge_layer/product_publication/ports/channel-matrix.port
 *
 * Contrato Format & OCR Channel Matrix de produto (PR-PUB-11).
 * Matriz declara formatos e capabilities — nunca executa OCR/parser/upload.
 * Sem Storage, Search, Intelligence ou UI.
 */

import type {
  ChannelCapabilityView,
  ChannelId,
  ChannelMatrixView,
  SupportedFormatView,
} from './public-types'

/**
 * ChannelMatrixServicePort — API da Format & OCR Channel Matrix.
 *
 * Fluxo: resolveChannel → resolveCapabilities → resolveSupportedFormats →
 * buildChannelMatrix → ChannelMatrixView.
 */
export type ChannelMatrixServicePort = {
  /** Resolve canal estrutural por id. */
  resolveChannel(channelId: ChannelId): Promise<ChannelMatrixView>

  /** Resolve capabilities declarativas do canal. */
  resolveCapabilities(channelId: ChannelId): Promise<ChannelCapabilityView>

  /** Resolve formatos suportados pelo canal. */
  resolveSupportedFormats(
    channelId: ChannelId,
  ): Promise<readonly SupportedFormatView[]>

  /** Constrói ChannelMatrixView a partir do registro estrutural. */
  buildChannelMatrix(channelId: ChannelId): Promise<ChannelMatrixView>

  /** Enumera o catálogo global de formatos estruturais. */
  listSupportedFormats(): Promise<readonly SupportedFormatView[]>
}

/** Alias explícito do contrato de serviço. */
export type ChannelMatrixPort = ChannelMatrixServicePort
