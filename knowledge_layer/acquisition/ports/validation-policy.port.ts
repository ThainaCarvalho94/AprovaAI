/**
 * knowledge_layer/acquisition/ports/validation-policy.port — ValidationPolicyPort.
 *
 * Políticas estruturais de admissão (formato / canal / tamanho).
 * Sem providers externos, sem storage, sem OCR, sem IA.
 */

import type { AcquisitionChannel } from './public-types'

export type ValidationPolicyPort = {
  /** Canal permitido pela política estrutural. */
  isChannelAllowed(channel: AcquisitionChannel): boolean

  /** Formato admitido (hint estrutural — sem sniffing / parsing). */
  isFormatSupported(formatHint: string | null): boolean

  /**
   * Tamanho permitido — placeholder nesta PR.
   * `null` = declaração ausente → tratado como placeholder (não falha).
   */
  isSizeAllowed(sizeBytes: number | null): boolean

  /** Formatos estruturalmente suportados. */
  supportedFormats(): readonly string[]

  /** Limite estrutural de tamanho (bytes); null = sem limite nesta fase. */
  maxSizeBytes(): number | null
}
