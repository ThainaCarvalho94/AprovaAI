/**
 * API pública do owner Contest Navigation para Session Reset (PLA-02 §8 etapa 6).
 * Bind pelo ContestNavProvider — orquestrador não acessa estado React interno.
 */

type ClearFn = () => void

let clearFn: ClearFn | null = null

/** Registra o clear do provider montado. */
export function bindClearContestNavSelection(fn: ClearFn): void {
  clearFn = fn
}

/**
 * Limpa seleção de concurso na navegação.
 * Idempotente: noop se o provider ainda não montou ou o estado já está limpo.
 */
export function clearContestNavSelection(): void {
  clearFn?.()
}

/** Test-only: remove o vínculo com o provider. */
export function unbindClearContestNavSelectionForTests(): void {
  clearFn = null
}
