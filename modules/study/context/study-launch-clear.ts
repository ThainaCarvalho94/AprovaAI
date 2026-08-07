/**
 * API pública do owner StudyLaunch para Session Reset (PLA-02 §8 etapas 6/9).
 * Bind pelo StudyLaunchProvider — orquestrador não acessa estado React interno.
 */

type ClearFn = () => void

let clearFn: ClearFn | null = null

/** Registra o clear do provider montado. */
export function bindClearPendingLaunch(fn: ClearFn): void {
  clearFn = fn
}

/**
 * Limpa pendingLaunch.
 * Idempotente: noop se o provider ainda não montou ou o estado já está limpo.
 */
export function clearPendingLaunch(): void {
  clearFn?.()
}

/** Test-only: remove o vínculo com o provider. */
export function unbindClearPendingLaunchForTests(): void {
  clearFn = null
}
