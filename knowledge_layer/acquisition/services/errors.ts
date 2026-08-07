/**
 * knowledge_layer/acquisition/services/errors — erros de superfície do Acquisition Runtime.
 *
 * Locais ao bounded context Acquisition. Sem dependência de Foundation /
 * Search / Intelligence / Consumer Integration.
 */

export type KlAcquisitionErrorCode =
  | 'NOT_WIRED'
  | 'NOT_FOUND'
  | 'INVALID_STATE'
  | 'INVALID_INPUT'
  | 'INVALID_CHANNEL'

export class KlAcquisitionError extends Error {
  readonly code: KlAcquisitionErrorCode

  constructor(code: KlAcquisitionErrorCode, message: string) {
    super(message)
    this.name = 'KlAcquisitionError'
    this.code = code
  }
}

/** Capability / adapter ainda não composto. */
export function notWired(operation: string): never {
  throw new KlAcquisitionError(
    'NOT_WIRED',
    `Acquisition Runtime: '${operation}' permanece NOT_WIRED (PR-KA-06).`,
  )
}

export function acquisitionNotFound(kind: string, id: string): never {
  throw new KlAcquisitionError(
    'NOT_FOUND',
    `Acquisition Runtime: ${kind} não encontrado: ${id}.`,
  )
}

export function acquisitionInvalidState(
  kind: string,
  id: string,
  expected: string,
  actual: string,
): never {
  throw new KlAcquisitionError(
    'INVALID_STATE',
    `Acquisition Runtime: ${kind} ${id} esperado ${expected}, atual ${actual}.`,
  )
}

export function acquisitionInvalidInput(
  operation: string,
  reason: string,
): never {
  throw new KlAcquisitionError(
    'INVALID_INPUT',
    `Acquisition Runtime: '${operation}' inválido — ${reason}.`,
  )
}

export function acquisitionInvalidChannel(
  channel: string,
  reason: string,
): never {
  throw new KlAcquisitionError(
    'INVALID_CHANNEL',
    `Acquisition Runtime: canal '${channel}' inválido — ${reason}.`,
  )
}
