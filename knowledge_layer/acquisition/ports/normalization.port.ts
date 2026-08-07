/**
 * knowledge_layer/acquisition/ports/normalization.port — NormalizationPort.
 *
 * Padronização estrutural de representação (PR-KA-04).
 * Sem OCR, sem parsing semântico, sem Search, sem SQL, sem chunks.
 * Responde apenas: "como este conteúdo deve ser representado internamente?"
 */

import type {
  NormalizationNeed,
  NormalizationResult,
  NormalizationRule,
  NormalizedDescriptor,
} from './public-types'

export type NormalizationServicePort = {
  /**
   * Normaliza representação a partir de ready_for_normalization.
   * Sucesso → normalized → ready_for_extraction.
   */
  normalize(need: NormalizationNeed): Promise<NormalizationResult>

  /** Padroniza metadata estrutural (formato / idioma placeholder). */
  normalizeMetadata(need: NormalizationNeed): Promise<NormalizationRule>

  /** Padroniza MIME — sem sniffing de bytes. */
  normalizeMime(need: NormalizationNeed): Promise<NormalizationRule>

  /** Resolve encoding canônico. */
  normalizeEncoding(need: NormalizationNeed): Promise<NormalizationRule>

  /** Padroniza nome de arquivo e extensão. */
  normalizeFilename(need: NormalizationNeed): Promise<NormalizationRule>

  /** Compõe NormalizationResult — somente estrutura. */
  buildNormalizationResult(
    need: NormalizationNeed,
    rules: readonly NormalizationRule[],
    descriptor: NormalizedDescriptor,
  ): NormalizationResult
}
