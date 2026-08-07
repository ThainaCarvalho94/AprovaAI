/**
 * Erros estruturais da composição Product Flow (PR-USER-02).
 */

export type ProductFlowErrorCode =
  | 'NOT_EXECUTABLE'
  | 'INVALID_CONTRACT'
  | 'INVALID_INPUT'
  | 'MISSING_PUBLIC_PORT'

export class ProductFlowError extends Error {
  readonly code: ProductFlowErrorCode

  constructor(code: ProductFlowErrorCode, message: string) {
    super(message)
    this.name = 'ProductFlowError'
    this.code = code
  }
}

/** Pipeline / refresh ainda não executável nesta fase. */
export function notExecutable(operation: string): never {
  throw new ProductFlowError(
    'NOT_EXECUTABLE',
    `Product Flow: '${operation}' não executa em pipeline-projection-runtime (PR-USER-03). Somente projeção / validação de contratos.`,
  )
}
