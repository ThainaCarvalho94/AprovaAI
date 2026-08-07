/**
 * Erros estruturais do Document Processing (PR-DOC2-02).
 */

export type DocumentProcessingErrorCode =
  | 'NOT_WIRED'
  | 'INVALID_INPUT'
  | 'INVALID_CONTRACT'
  | 'NOT_FOUND'
  | 'UNSUPPORTED_FORMAT'
  | 'MISSING_DEPENDENCY'

export class DocumentProcessingError extends Error {
  readonly code: DocumentProcessingErrorCode

  constructor(code: DocumentProcessingErrorCode, message: string) {
    super(message)
    this.name = 'DocumentProcessingError'
    this.code = code
  }
}

/** Capability ainda não wired (parse / processing / foundation handoff). */
export function notWired(operation: string): never {
  throw new DocumentProcessingError(
    'NOT_WIRED',
    `Document Processing: '${operation}' permanece NOT_WIRED (document-processing-boundary · PR-DOC2-02). Sem parsing real · sem OCR · sem bibliotecas PDF/DOCX.`,
  )
}
