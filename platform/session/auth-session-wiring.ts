/**
 * PLA-02 §12 — Ponte Authentication → Session Lifecycle (PR-05).
 *
 * Authentication dispara Session Reset; não limpa estado personalizado.
 * Nenhuma limpeza de QueryClient, localStorage, Maps, Guided Session ou
 * Learning Engine vive aqui — apenas o disparo de performSessionReset.
 *
 * Ordem canônica (PLA-02 §7.2 + fluxo PR-05):
 *   Logout → performSessionReset(userId) → encerramento da identidade
 *
 * SIGNED_OUT (logout local ou revogação remota) também dispara Reset.
 * Múltiplos disparos são seguros: performSessionReset é idempotente.
 */

import {
  performSessionReset,
  type SessionResetOptions,
  type SessionResetResult,
} from './perform-session-reset'

export type SessionResetDispatcher = (
  options?: SessionResetOptions,
) => SessionResetResult

const EMPTY_FAILURE: SessionResetResult = { ok: false, steps: [] }

/**
 * Dispara Session Reset a partir de um evento de Authentication.
 * Nunca propaga exceção: falha de owner não impede o Auth de seguir.
 */
export function dispatchSessionResetFromAuth(
  userId: string | null | undefined,
  dispatch: SessionResetDispatcher = performSessionReset,
): SessionResetResult {
  try {
    return dispatch({ userId })
  } catch (error) {
    console.error('[AuthSessionWiring] performSessionReset failed:', error)
    return EMPTY_FAILURE
  }
}

/**
 * Logout iniciado pelo usuário.
 *
 * 1. Session Reset com o userId ainda conhecido
 * 2. Encerramento da identidade (sempre executado, mesmo se Reset falhar)
 */
export async function logoutAndResetSession(params: {
  userId: string | null | undefined
  signOutIdentity: () => Promise<void>
  dispatch?: SessionResetDispatcher
}): Promise<SessionResetResult> {
  const result = dispatchSessionResetFromAuth(
    params.userId,
    params.dispatch ?? performSessionReset,
  )
  await params.signOutIdentity()
  return result
}

/**
 * Evento SIGNED_OUT — cobre logout local e revogação remota da sessão.
 * Deve receber o userId capturado antes da identidade ser anulada.
 */
export function handleAuthSignedOut(
  userId: string | null | undefined,
  dispatch: SessionResetDispatcher = performSessionReset,
): SessionResetResult {
  return dispatchSessionResetFromAuth(userId, dispatch)
}
