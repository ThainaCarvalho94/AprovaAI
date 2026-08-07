/**
 * knowledge_layer/acquisition/ports/extraction-policy.port — ExtractionPolicyPort.
 *
 * Políticas estruturais de extração (título / tipo / chunks / hash).
 * Sem providers externos, sem OCR inteligente, sem IA, sem interpretação.
 */

export type PlannedStructuralChunk = {
  ordinal: number
  text: string | null
  content_ref: string | null
}

export type ExtractionPolicyPort = {
  /** Título canônico a partir de declarações estruturais. */
  resolveTitle(
    titleHint: string | null,
    filename: string | null,
    sourceLabel: string | null,
  ): string

  /** Tipo de documento canônico (sem classificação semântica). */
  resolveDocumentType(
    typeHint: string | null,
    formatHint: string | null,
  ): string

  /**
   * Planeja chunks estruturais.
   * Determinístico; sem OCR; sem segmentação semântica por IA.
   */
  planChunks(
    contentText: string | null,
    contentRef: string | null,
  ): readonly PlannedStructuralChunk[]

  /** Hash estrutural do conteúdo declarado — sem I/O de bytes. */
  contentHash(
    contentText: string | null,
    contentRef: string | null,
  ): string | null

  /** Próximo número de versão (append-only). */
  nextVersionNumber(existingCount: number): number
}
