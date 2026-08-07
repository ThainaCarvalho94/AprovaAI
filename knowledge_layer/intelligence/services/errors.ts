/**
 * knowledge_layer/intelligence/services/errors — erros de superfície do Intelligence Runtime.
 *
 * Locais ao bounded context Intelligence. Sem dependência da Foundation / Search Runtime.
 */

export type KlIntelligenceErrorCode =
  | 'NOT_WIRED'
  | 'NOT_FOUND'
  | 'INVALID_STATE'
  | 'INVALID_INPUT'
  | 'ASSET_ENDPOINT_FORBIDDEN'
  | 'OWNERSHIP_VIOLATION'
  | 'MASTERY_FORBIDDEN'
  | 'ASSEMBLED_CONTEXT_REQUIRED'
  | 'SCOPE_MISMATCH'

export class KlIntelligenceError extends Error {
  readonly code: KlIntelligenceErrorCode

  constructor(code: KlIntelligenceErrorCode, message: string) {
    super(message)
    this.name = 'KlIntelligenceError'
    this.code = code
  }
}

/** Capability / adapter ainda não composto (skeleton PR-INT-01). */
export function notWired(operation: string): never {
  throw new KlIntelligenceError(
    'NOT_WIRED',
    `Intelligence Runtime: '${operation}' permanece NOT_WIRED (skeleton PR-INT-01).`,
  )
}

export function orgNotFound(kind: string, id: string): never {
  throw new KlIntelligenceError(
    'NOT_FOUND',
    `Intelligence Runtime: ${kind} não encontrado: ${id}.`,
  )
}

export function orgInvalidState(
  kind: string,
  id: string,
  expected: string,
  actual: string,
): never {
  throw new KlIntelligenceError(
    'INVALID_STATE',
    `Intelligence Runtime: ${kind} ${id} esperado ${expected}, atual ${actual}.`,
  )
}

export function orgInvalidInput(operation: string, reason: string): never {
  throw new KlIntelligenceError(
    'INVALID_INPUT',
    `Intelligence Runtime: '${operation}' inválido — ${reason}.`,
  )
}

export function assetEndpointForbidden(operation: string): never {
  throw new KlIntelligenceError(
    'ASSET_ENDPOINT_FORBIDDEN',
    `Intelligence Runtime: '${operation}' — Relation nunca aponta a Asset.`,
  )
}

export function ownershipViolation(operation: string, reason: string): never {
  throw new KlIntelligenceError(
    'OWNERSHIP_VIOLATION',
    `Intelligence Runtime: '${operation}' — ${reason}.`,
  )
}

export function masteryForbidden(operation: string): never {
  throw new KlIntelligenceError(
    'MASTERY_FORBIDDEN',
    `Intelligence Runtime: '${operation}' — fatos org. não carregam mastery / progresso do aluno.`,
  )
}

export function assembledContextRequired(operation: string): never {
  throw new KlIntelligenceError(
    'ASSEMBLED_CONTEXT_REQUIRED',
    `Intelligence Runtime: '${operation}' exige Assembled Context (via need ou AssembledContextPort).`,
  )
}

export function scopeMismatch(
  operation: string,
  expected: string,
  actual: string,
): never {
  throw new KlIntelligenceError(
    'SCOPE_MISMATCH',
    `Intelligence Runtime: '${operation}' — scope mismatch (expected workspace ${expected}, got ${actual}).`,
  )
}

export function invalidAssembledContext(
  operation: string,
  reason: string,
): never {
  throw new KlIntelligenceError(
    'INVALID_INPUT',
    `Intelligence Runtime: '${operation}' Assembled Context inválido — ${reason}.`,
  )
}

export function invalidInterpretation(
  operation: string,
  reason: string,
): never {
  throw new KlIntelligenceError(
    'INVALID_INPUT',
    `Intelligence Runtime: '${operation}' Interpretation View inválido — ${reason}.`,
  )
}

export function invalidSignalBundle(
  operation: string,
  reason: string,
): never {
  throw new KlIntelligenceError(
    'INVALID_INPUT',
    `Intelligence Runtime: '${operation}' Signal Bundle inválido — ${reason}.`,
  )
}

export function derivedNotFound(kind: string, id: string): never {
  throw new KlIntelligenceError(
    'NOT_FOUND',
    `Intelligence Runtime: derivado ${kind} não encontrado: ${id}.`,
  )
}

export function derivedInvalidState(
  kind: string,
  id: string,
  expected: string,
  actual: string,
): never {
  throw new KlIntelligenceError(
    'INVALID_STATE',
    `Intelligence Runtime: derivado ${kind} ${id} esperado ${expected}, atual ${actual}.`,
  )
}
