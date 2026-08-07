/**
 * Sprint 1 / PR-04 — performSessionReset orchestrator (PLA-02 §8).
 * Executar: npm run test:session-reset
 */
import assert from 'node:assert/strict'
import {
  performSessionReset,
  SESSION_RESET_STEP_IDS,
  type SessionResetStepId,
} from './perform-session-reset'

function trackingOwners() {
  const order: SessionResetStepId[] = []
  const owners = Object.fromEntries(
    SESSION_RESET_STEP_IDS.map((id) => [
      id,
      () => {
        order.push(id)
      },
    ]),
  ) as Record<SessionResetStepId, () => void>
  return { order, owners }
}

function run() {
  // ── Ordem correta dos owners (PLA-02 §8) ─────────────────────────────────
  {
    const { order, owners } = trackingOwners()
    const result = performSessionReset({ owners })
    assert.deepEqual(order, [...SESSION_RESET_STEP_IDS])
    assert.equal(result.ok, true)
    assert.equal(result.steps.length, SESSION_RESET_STEP_IDS.length)
    console.log('ok — ordem correta dos owners')
  }

  // ── Todos os owners são chamados ─────────────────────────────────────────
  {
    const { order, owners } = trackingOwners()
    performSessionReset({ owners })
    for (const id of SESSION_RESET_STEP_IDS) {
      assert.ok(order.includes(id), `owner ausente: ${id}`)
    }
    assert.equal(order.length, SESSION_RESET_STEP_IDS.length)
    console.log('ok — todos os owners são chamados')
  }

  // ── Idempotência ─────────────────────────────────────────────────────────
  {
    const { owners } = trackingOwners()
    const first = performSessionReset({ owners })
    const second = performSessionReset({ owners })
    assert.equal(first.ok, true)
    assert.equal(second.ok, true)
    assert.doesNotThrow(() => {
      performSessionReset({ owners })
      performSessionReset({ owners })
    })
    console.log('ok — performSessionReset é idempotente')
  }

  // ── Falha de um owner não interrompe os demais ───────────────────────────
  {
    const order: SessionResetStepId[] = []
    const owners = Object.fromEntries(
      SESSION_RESET_STEP_IDS.map((id) => [
        id,
        () => {
          order.push(id)
          if (id === 'subjects') {
            throw new Error('subjects boom')
          }
        },
      ]),
    ) as Record<SessionResetStepId, () => void>

    const errors: unknown[] = []
    const originalError = console.error
    console.error = (...args: unknown[]) => {
      errors.push(args)
    }

    let result
    try {
      result = performSessionReset({ owners })
    } finally {
      console.error = originalError
    }

    assert.equal(result!.ok, false)
    assert.deepEqual(order, [...SESSION_RESET_STEP_IDS])
    const subjectsStep = result!.steps.find((s) => s.step === 'subjects')
    assert.equal(subjectsStep?.ok, false)
    assert.match(subjectsStep?.error ?? '', /subjects boom/)
    assert.ok(result!.steps.filter((s) => s.ok).length >= 9)
    assert.ok(errors.length >= 1)
    console.log('ok — falha de um owner não interrompe os demais')
  }

  // ── Session Reset vazio não lança exceções ───────────────────────────────
  {
    assert.doesNotThrow(() => {
      const result = performSessionReset()
      assert.equal(typeof result.ok, 'boolean')
      assert.equal(result.steps.length, SESSION_RESET_STEP_IDS.length)
    })
    assert.doesNotThrow(() => {
      performSessionReset({ userId: null })
      performSessionReset({ userId: undefined })
      performSessionReset({})
    })
    console.log('ok — Session Reset vazio não lança exceções')
  }

  // ── Resultado consolidado preserva ordem das etapas ──────────────────────
  {
    const { owners } = trackingOwners()
    const result = performSessionReset({ owners })
    assert.deepEqual(
      result.steps.map((s) => s.step),
      [...SESSION_RESET_STEP_IDS],
    )
    console.log('ok — resultado consolidado na ordem §8')
  }

  console.log('ok — performSessionReset orchestrator (PR-04)')
}

run()
