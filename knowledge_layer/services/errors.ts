/**
 * knowledge_layer/services/errors — erros de superfície pública (PR-KL-06).
 *
 * Distintos de KlInvariantError / KlIngestionError (domínio interno).
 */

export type KlServiceErrorCode =
  | 'NOT_WIRED'
  | 'INVALID_CITATION'
  | 'NOT_ELIGIBLE'
  | 'ASSET_FORBIDDEN'

export class KlServiceError extends Error {
  readonly code: KlServiceErrorCode

  constructor(code: KlServiceErrorCode, message: string) {
    super(message)
    this.name = 'KlServiceError'
    this.code = code
  }
}

/** Persistência / adapters ainda não compostos (scaffold Sprint 1 — wiring em sprint futura). */
export function notWired(operation: string): never {
  throw new KlServiceError(
    'NOT_WIRED',
    `Knowledge Services: '${operation}' requer wiring de persistência (adapters internos).`,
  )
}
