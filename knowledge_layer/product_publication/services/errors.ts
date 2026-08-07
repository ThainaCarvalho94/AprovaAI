/**
 * knowledge_layer/product_publication/services/errors — erros de superfície
 * do Product Publication Runtime.
 *
 * Locais ao bounded context Product Publication.
 * Sem dependência de Foundation / Search / Intelligence / Acquisition / CI.
 */

export type KlProductPublicationErrorCode =
  | 'NOT_WIRED'
  | 'NOT_FOUND'
  | 'INVALID_STATE'
  | 'INVALID_INPUT'

export class KlProductPublicationError extends Error {
  readonly code: KlProductPublicationErrorCode

  constructor(code: KlProductPublicationErrorCode, message: string) {
    super(message)
    this.name = 'KlProductPublicationError'
    this.code = code
  }
}

/** Capability / adapter ainda não composto (PR-PUB-08: ProductPublication NOT_WIRED). */
export function notWired(operation: string): never {
  throw new KlProductPublicationError(
    'NOT_WIRED',
    `Product Publication Runtime: '${operation}' permanece NOT_WIRED (monitoring-surface-runtime · PR-PUB-08).`,
  )
}
