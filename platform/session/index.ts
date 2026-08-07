/**
 * Platform — Session Lifecycle (PLA-02).
 * Orquestra Session Reset; não possui estado personalizado próprio.
 */

export {
  performSessionReset,
  SESSION_RESET_STEP_IDS,
  type SessionResetOptions,
  type SessionResetResult,
  type SessionResetStepId,
  type SessionResetStepResult,
} from './perform-session-reset'

export {
  dispatchSessionResetFromAuth,
  handleAuthSignedOut,
  logoutAndResetSession,
  type SessionResetDispatcher,
} from './auth-session-wiring'
