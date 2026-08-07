/**
 * consumer_integration/services/errors — erros estruturais do Consumer Integration.
 *
 * PR-CI-09: Dashboard + Study Session + Coach + Review + Practice + Mentor
 * funcionais. `notWired` permanece para regressão estrutural / callers legados.
 */

export type ConsumerIntegrationErrorCode = 'NOT_WIRED'

export class ConsumerIntegrationError extends Error {
  readonly code: ConsumerIntegrationErrorCode

  constructor(code: ConsumerIntegrationErrorCode, message: string) {
    super(message)
    this.name = 'ConsumerIntegrationError'
    this.code = code
  }
}

export function notWired(operation: string): never {
  throw new ConsumerIntegrationError(
    'NOT_WIRED',
    `Consumer Integration: '${operation}' permanece NOT_WIRED (PR-CI-09 — Dashboard + Study Session + Coach + Review + Practice + Mentor funcionais).`,
  )
}
