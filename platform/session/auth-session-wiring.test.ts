/**
 * Sprint 1 / PR-05 — Auth ↔ Session Lifecycle wiring (PLA-02 §12).
 * Executar: npm run test:auth-session-wiring
 */
import assert from 'node:assert/strict'
import {
  dispatchSessionResetFromAuth,
  handleAuthSignedOut,
  logoutAndResetSession,
  type SessionResetDispatcher,
} from './auth-session-wiring'
import type { SessionResetResult } from './perform-session-reset'

function okResult(): SessionResetResult {
  return { ok: true, steps: [] }
}

function failResult(): SessionResetResult {
  return {
    ok: false,
    steps: [{ step: 'subjects', ok: false, error: 'subjects boom' }],
  }
}

function trackingDispatch() {
  const calls: Array<{ userId: string | null | undefined }> = []
  const dispatch: SessionResetDispatcher = (options) => {
    calls.push({ userId: options?.userId })
    return okResult()
  }
  return { calls, dispatch }
}

async function run() {
  // ── logout dispara performSessionReset() ─────────────────────────────────
  {
    const { calls, dispatch } = trackingDispatch()
    let identityEnded = false

    const result = await logoutAndResetSession({
      userId: 'user-a',
      dispatch,
      signOutIdentity: async () => {
        identityEnded = true
      },
    })

    assert.equal(calls.length, 1)
    assert.equal(calls[0]?.userId, 'user-a')
    assert.equal(identityEnded, true)
    assert.equal(result.ok, true)
    console.log('ok — logout dispara performSessionReset()')
  }

  // ── SIGNED_OUT dispara performSessionReset() ─────────────────────────────
  {
    const { calls, dispatch } = trackingDispatch()
    const result = handleAuthSignedOut('user-b', dispatch)

    assert.equal(calls.length, 1)
    assert.equal(calls[0]?.userId, 'user-b')
    assert.equal(result.ok, true)
    console.log('ok — SIGNED_OUT dispara performSessionReset()')
  }

  // ── Reset conforme contrato: Reset antes do encerramento da identidade ───
  {
    const order: string[] = []
    const dispatch: SessionResetDispatcher = (options) => {
      order.push(`reset:${options?.userId ?? 'none'}`)
      return okResult()
    }

    await logoutAndResetSession({
      userId: 'user-c',
      dispatch,
      signOutIdentity: async () => {
        order.push('identity')
      },
    })

    assert.deepEqual(order, ['reset:user-c', 'identity'])
    console.log('ok — contrato: Session Reset antes do encerramento da identidade')
  }

  // ── falha em um owner não impede encerramento da identidade ──────────────
  {
    let identityEnded = false
    const dispatch: SessionResetDispatcher = () => failResult()

    const result = await logoutAndResetSession({
      userId: 'user-d',
      dispatch,
      signOutIdentity: async () => {
        identityEnded = true
      },
    })

    assert.equal(result.ok, false)
    assert.equal(identityEnded, true)
    console.log('ok — falha de owner não impede encerramento da identidade')
  }

  // ── exceção no dispatch também não bloqueia identidade ───────────────────
  {
    let identityEnded = false
    const errors: unknown[] = []
    const originalError = console.error
    console.error = (...args: unknown[]) => {
      errors.push(args)
    }

    try {
      const dispatch: SessionResetDispatcher = () => {
        throw new Error('orchestrator boom')
      }

      const result = await logoutAndResetSession({
        userId: 'user-e',
        dispatch,
        signOutIdentity: async () => {
          identityEnded = true
        },
      })

      assert.equal(result.ok, false)
      assert.equal(identityEnded, true)
      assert.ok(errors.length >= 1)
    } finally {
      console.error = originalError
    }

    console.log('ok — exceção no Reset não impede encerramento da identidade')
  }

  // ── múltiplos eventos consecutivos permanecem seguros ────────────────────
  {
    const { calls, dispatch } = trackingDispatch()
    let identityEnds = 0

    await logoutAndResetSession({
      userId: 'user-f',
      dispatch,
      signOutIdentity: async () => {
        identityEnds += 1
      },
    })
    // Eco SIGNED_OUT do mesmo logout (ou revogação remota logo após).
    handleAuthSignedOut('user-f', dispatch)
    handleAuthSignedOut('user-f', dispatch)
    dispatchSessionResetFromAuth('user-f', dispatch)

    assert.equal(calls.length, 4)
    assert.ok(calls.every((c) => c.userId === 'user-f'))
    assert.equal(identityEnds, 1)
    assert.doesNotThrow(() => {
      handleAuthSignedOut(null, dispatch)
      handleAuthSignedOut(undefined, dispatch)
    })
    console.log('ok — múltiplos eventos consecutivos permanecem seguros')
  }

  // ── dispatchSessionResetFromAuth encaminha userId ────────────────────────
  {
    const { calls, dispatch } = trackingDispatch()
    dispatchSessionResetFromAuth(null, dispatch)
    dispatchSessionResetFromAuth(undefined, dispatch)
    assert.equal(calls.length, 2)
    assert.equal(calls[0]?.userId, null)
    assert.equal(calls[1]?.userId, undefined)
    console.log('ok — userId null/undefined encaminhado sem lançar')
  }

  console.log('ok — Auth Session Wiring (PR-05)')
}

run().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
