/**
 * DocumentParserAdapterPort — contrato canônico (DOC2-01 §4 / PR-DOC2-02).
 *
 * Um adapter por formato. Parse permanece NOT_WIRED nesta PR.
 */

import type {
  DocumentFormat,
  DocumentReference,
  ParserAdapterName,
  ParserMetadata,
  StructuredDocument,
} from './public-types'

/**
 * Contrato canônico DocumentParserAdapter.
 * supports / parse / metadata — sem I/O Storage dentro do KL.
 */
export type DocumentParserAdapterPort = {
  readonly name: ParserAdapterName
  readonly format: DocumentFormat

  /** True se o adapter declara suporte ao formato. */
  supports(format: DocumentFormat | string): boolean

  /**
   * Parse → StructuredDocument.
   * PR-DOC2-02: NOT_WIRED (nenhuma biblioteca PDF/DOCX/OCR).
   */
  parse(reference: DocumentReference): Promise<StructuredDocument>

  /** Metadados declarativos do adapter (sem execução de parse). */
  metadata(): ParserMetadata
}
