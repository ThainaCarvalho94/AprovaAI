/**
 * LE-02 — Testes da máquina de estados da Missão do Dia.
 * Executar: npx --yes tsx learning_engine/utils/mission-lifecycle.test.ts
 */
import assert from 'node:assert/strict'
import {
  assertDailyMissionStatusTransition,
  canTransitionDailyMissionStatus,
  DAILY_MISSION_STATUS_FLOW,
  getAllowedDailyMissionTransitions,
} from './mission'
import type { RecommendationStatus } from '../types'

function expectAllowed(from: RecommendationStatus, to: RecommendationStatus) {
  assert.equal(
    canTransitionDailyMissionStatus(from, to),
    true,
    `esperava permitir ${from} → ${to}`,
  )
  assert.doesNotThrow(() => assertDailyMissionStatusTransition(from, to))
}

function expectRejected(from: RecommendationStatus, to: RecommendationStatus) {
  assert.equal(
    canTransitionDailyMissionStatus(from, to),
    false,
    `esperava rejeitar ${from} → ${to}`,
  )
  assert.throws(
    () => assertDailyMissionStatusTransition(from, to),
    /Transição inválida/,
  )
}

/** Simula o ciclo de vida sem I/O — mesmas regras do LearningEngineService. */
function simulateLifecycle() {
  let status: RecommendationStatus = 'pending'

  function transition(to: RecommendationStatus, action: string) {
    assertDailyMissionStatusTransition(status, to)
    status = to
    return { action, status }
  }

  const steps = [
    transition('in_progress', 'start()'),
    transition('paused', 'pause()'),
    transition('in_progress', 'resume()'),
    transition('done', 'complete()'),
  ]

  assert.deepEqual(
    steps.map((s) => s.status),
    ['in_progress', 'paused', 'in_progress', 'done'],
  )

  // Nova missão: expire a partir de pending
  status = 'pending'
  transition('expired', 'expire()')
  assert.equal(status, 'expired')
}

function run() {
  assert.deepEqual(
    [...DAILY_MISSION_STATUS_FLOW],
    ['pending', 'in_progress', 'paused', 'done', 'expired', 'cancelled'],
  )

  // --- Ciclo feliz: criar → iniciar → pausar → retomar → concluir ---
  simulateLifecycle()

  // --- Transições oficiais ---
  expectAllowed('pending', 'in_progress') // start
  expectAllowed('in_progress', 'paused') // pause
  expectAllowed('paused', 'in_progress') // resume
  expectAllowed('in_progress', 'done') // complete
  expectAllowed('paused', 'done') // complete enquanto pausada
  expectAllowed('pending', 'expired') // expire
  expectAllowed('in_progress', 'expired')
  expectAllowed('paused', 'expired')
  expectAllowed('pending', 'cancelled') // cancel (opcional)
  expectAllowed('in_progress', 'cancelled')
  expectAllowed('paused', 'cancelled')

  // Idempotência
  for (const s of DAILY_MISSION_STATUS_FLOW) {
    expectAllowed(s, s)
  }
  expectAllowed('skipped', 'skipped')

  // --- Transições inválidas ---
  expectRejected('pending', 'paused')
  expectRejected('pending', 'done')
  expectRejected('done', 'in_progress')
  expectRejected('done', 'paused')
  expectRejected('done', 'pending')
  expectRejected('expired', 'in_progress')
  expectRejected('expired', 'pending')
  expectRejected('cancelled', 'in_progress')
  expectRejected('cancelled', 'pending')
  expectRejected('skipped', 'in_progress')
  expectRejected('paused', 'pending')
  expectRejected('in_progress', 'pending')
  expectRejected('done', 'expired')
  expectRejected('expired', 'cancelled')

  // Destinos a partir de pending não incluem paused/done
  assert.deepEqual(getAllowedDailyMissionTransitions('pending'), [
    'in_progress',
    'expired',
    'cancelled',
  ])
  assert.deepEqual(getAllowedDailyMissionTransitions('in_progress'), [
    'paused',
    'done',
    'expired',
    'cancelled',
  ])
  assert.deepEqual(getAllowedDailyMissionTransitions('paused'), [
    'in_progress',
    'done',
    'expired',
    'cancelled',
  ])
  assert.deepEqual(getAllowedDailyMissionTransitions('done'), [])
  assert.deepEqual(getAllowedDailyMissionTransitions('expired'), [])
  assert.deepEqual(getAllowedDailyMissionTransitions('cancelled'), [])

  console.log('LE-02 mission lifecycle: todos os testes passaram.')
}

run()
