/**
 * Erros estruturais do Upload Service (PR-DOC-05).
 */

export type UploadErrorCode =
  | 'NOT_WIRED'
  | 'INVALID_INPUT'
  | 'INVALID_CONTRACT'
  | 'INVALID_STATE'
  | 'NOT_FOUND'
  | 'MISSING_DEPENDENCY'

export class UploadError extends Error {
  readonly code: UploadErrorCode

  constructor(code: UploadErrorCode, message: string) {
    super(message)
    this.name = 'UploadError'
    this.code = code
  }
}

/** Capability ainda não wired (ex.: resolveObject Storage). */
export function notWired(operation: string): never {
  throw new UploadError(
    'NOT_WIRED',
    `Upload Service: '${operation}' permanece NOT_WIRED (document-ingestion-runtime-complete · PR-DOC-06). Sem I/O de bytes.`,
  )
}
