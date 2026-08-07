/**
 * Sprint 1 / PR-03 — QueryClient Helper (Session Reset etapa 1).
 * Executar: npm run test:app-query-client
 */
import assert from 'node:assert/strict'
import { QueryClient } from '@tanstack/react-query'
import {
  bindAppQueryClient,
  getAppQueryClient,
  resetAppQueryClient,
  unbindAppQueryClientForTests,
} from './app-query-client'

function run() {
  unbindAppQueryClientForTests()

  // ── Sem provider: get null; reset idempotente ────────────────────────────
  assert.equal(getAppQueryClient(), null)
  assert.doesNotThrow(() => resetAppQueryClient())
  console.log('ok — reset sem client é noop')

  // ── bind + get ───────────────────────────────────────────────────────────
  const client = new QueryClient()
  bindAppQueryClient(client)
  assert.equal(getAppQueryClient(), client)
  console.log('ok — bind/get retorna o mesmo client')

  // ── reset esvazia cache personalizado ────────────────────────────────────
  client.setQueryData(['dashboard', 'profile', 'user-a'], { name: 'A' })
  client.setQueryData(['subjects', 'matters', 'user-a', 'contest-1'], [{ id: 1 }])
  client.setQueryData(['learningEngine', 'mentorSlice', 'user-a'], { ok: true })

  assert.equal(client.getQueryCache().getAll().length, 3)

  resetAppQueryClient()

  assert.equal(client.getQueryCache().getAll().length, 0)
  assert.equal(client.getQueryData(['dashboard', 'profile', 'user-a']), undefined)
  assert.equal(
    client.getQueryData(['subjects', 'matters', 'user-a', 'contest-1']),
    undefined,
  )
  console.log('ok — resetAppQueryClient limpa todo o cache')

  // ── Idempotência ─────────────────────────────────────────────────────────
  client.setQueryData(['residual', 'user-a'], 1)
  resetAppQueryClient()
  resetAppQueryClient()
  assert.equal(client.getQueryCache().getAll().length, 0)
  console.log('ok — resetAppQueryClient é idempotente')

  // ── Ownership: só limpa o QueryClient vinculado ──────────────────────────
  const other = new QueryClient()
  other.setQueryData(['other'], 'keep')
  bindAppQueryClient(client)
  client.setQueryData(['mine'], 'gone')
  resetAppQueryClient()
  assert.equal(client.getQueryData(['mine']), undefined)
  assert.equal(other.getQueryData(['other']), 'keep')
  console.log('ok — reset não toca QueryClient não vinculado')

  unbindAppQueryClientForTests()
  console.log('ok — app-query-client helper (PR-03)')
}

run()
