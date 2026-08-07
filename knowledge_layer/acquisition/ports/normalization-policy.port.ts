/**
 * knowledge_layer/acquisition/ports/normalization-policy.port — NormalizationPolicyPort.
 *
 * Políticas estruturais de padronização (MIME / encoding / filename / idioma).
 * Sem providers externos, sem storage, sem OCR, sem IA, sem interpretação.
 */

export type NormalizationPolicyPort = {
  /** MIME canônico a partir de declarações estruturais — sem sniffing. */
  canonicalizeMime(
    mimeHint: string | null,
    formatHint: string | null,
    extension: string | null,
  ): string

  /** Encoding canônico — default estrutural quando ausente. */
  canonicalizeEncoding(encodingHint: string | null): string

  /** Nome de arquivo canônico — sem path, sem I/O. */
  canonicalizeFilename(
    filename: string | null,
    extension: string,
  ): string

  /** Extensão canônica a partir do nome / format_hint. */
  canonicalizeExtension(
    filename: string | null,
    formatHint: string | null,
  ): string

  /**
   * Idioma canônico — placeholder nesta PR.
   * Nunca detecta idioma a partir do conteúdo.
   */
  canonicalizeLanguage(languageHint: string | null): string

  /** Formato canônico (hint estrutural em minúsculas). */
  canonicalizeFormat(formatHint: string | null, extension: string): string

  /** Encoding padrão estrutural. */
  defaultEncoding(): string

  /** Idioma placeholder estrutural (ISO 639 undetermined). */
  defaultLanguage(): string
}
