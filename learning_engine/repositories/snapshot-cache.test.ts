/**
 * Sprint 1 / PR-01 — snapshotCache fail closed (UT-01, UT-02).
 * Executar: npm run test:snapshot-cache
 */
import assert from 'node:assert/strict'
import {
  buildPersonalizedSnapshotCacheKey,
  clearLearningEngineSnapshotCache,
  FORBIDDEN_PERSONALIZED_CACHE_USER_SEGMENTS,
  invalidateLearningEngineSnapshotCache,
  isValidPersonalizedCacheUserId,
  listSnapshotCacheKeysForTests,
  loadWithPersonalizedSnapshotCache,
  resetSnapshotCacheForTests,
} from './snapshot-cache'

type FakeSnapshot = {
  userId: string
  contest: { userContestId: string }
  label: string
}

function fakeSnapshot(
  userId: string,
  userContestId: string,
  label = 'ok',
): FakeSnapshot {
  return { userId, contest: { userContestId }, label }
}

async function run() {
  resetSnapshotCacheForTests()

  // ── UT-01 — Recusa de chave genérica ─────────────────────────────────────
  for (const generic of FORBIDDEN_PERSONALIZED_CACHE_USER_SEGMENTS) {
    assert.equal(isValidPersonalizedCacheUserId(generic), false)
    assert.equal(buildPersonalizedSnapshotCacheKey('uc-1', generic), null)
  }
  assert.equal(isValidPersonalizedCacheUserId(''), false)
  assert.equal(isValidPersonalizedCacheUserId('   '), false)
  assert.equal(isValidPersonalizedCacheUserId(null), false)
  assert.equal(isValidPersonalizedCacheUserId(undefined), false)
  assert.equal(buildPersonalizedSnapshotCacheKey('uc-1', undefined), null)

  let genericLoads = 0
  const fromGeneric = await loadWithPersonalizedSnapshotCache(
    'uc-1',
    'session',
    async () => {
      genericLoads += 1
      return fakeSnapshot('resolved-user', 'uc-1', 'from-generic')
    },
    30_000,
  )
  assert.equal(fromGeneric.label, 'from-generic')
  assert.equal(genericLoads, 1)
  assert.deepEqual(
    listSnapshotCacheKeysForTests(),
    [],
    'chave genérica não deve gravar no Map',
  )

  const fromAnonymous = await loadWithPersonalizedSnapshotCache(
    'uc-1',
    'anonymous',
    async () => fakeSnapshot('resolved-user', 'uc-1', 'anon'),
    30_000,
  )
  assert.equal(fromAnonymous.label, 'anon')
  assert.deepEqual(listSnapshotCacheKeysForTests(), [])

  const fromDefault = await loadWithPersonalizedSnapshotCache(
    'uc-1',
    'default',
    async () => fakeSnapshot('resolved-user', 'uc-1', 'def'),
    30_000,
  )
  assert.equal(fromDefault.label, 'def')
  assert.deepEqual(listSnapshotCacheKeysForTests(), [])

  console.log('ok — UT-01 recusa de chave genérica')

  // ── UT-02 — Fail closed na ausência de userId ────────────────────────────
  resetSnapshotCacheForTests()

  // Pré-popula residual de outro usuário — não deve ser reutilizado sem userId.
  await loadWithPersonalizedSnapshotCache(
    'uc-1',
    'user-a',
    async () => fakeSnapshot('user-a', 'uc-1', 'a'),
    30_000,
  )
  assert.deepEqual(listSnapshotCacheKeysForTests(), ['user-a:uc-1'])

  let noUserLoads = 0
  const withoutUser = await loadWithPersonalizedSnapshotCache(
    'uc-1',
    undefined,
    async () => {
      noUserLoads += 1
      return fakeSnapshot('user-a', 'uc-1', 'uncached')
    },
    30_000,
  )
  assert.equal(withoutUser.label, 'uncached')
  assert.equal(noUserLoads, 1, 'sem userId não lê cache — sempre executa loader')
  assert.deepEqual(
    listSnapshotCacheKeysForTests(),
    ['user-a:uc-1'],
    'sem userId não grava nem altera entradas existentes',
  )

  // contestId sozinho não autoriza particionamento / invalidação personalizada
  invalidateLearningEngineSnapshotCache('uc-1', undefined)
  assert.deepEqual(
    listSnapshotCacheKeysForTests(),
    ['user-a:uc-1'],
    'invalidação sem userId válido é noop (fail closed)',
  )

  console.log('ok — UT-02 fail closed sem userId')

  // ── Isolamento cross-user + remoção de dual-key ──────────────────────────
  resetSnapshotCacheForTests()

  let loadsA = 0
  const snapA = await loadWithPersonalizedSnapshotCache(
    'active',
    'user-a',
    async () => {
      loadsA += 1
      return fakeSnapshot('user-a', 'uc-resolved', 'a')
    },
    30_000,
  )
  assert.equal(snapA.label, 'a')
  assert.equal(loadsA, 1)
  assert.deepEqual(
    listSnapshotCacheKeysForTests(),
    ['user-a:uc-resolved'],
    'chave ambígua user-a:active deve ser removida após resolve',
  )

  let loadsB = 0
  const snapB = await loadWithPersonalizedSnapshotCache(
    'uc-resolved',
    'user-b',
    async () => {
      loadsB += 1
      return fakeSnapshot('user-b', 'uc-resolved', 'b')
    },
    30_000,
  )
  assert.equal(snapB.label, 'b')
  assert.equal(loadsB, 1)

  const againA = await loadWithPersonalizedSnapshotCache(
    'uc-resolved',
    'user-a',
    async () => {
      loadsA += 1
      return fakeSnapshot('user-a', 'uc-resolved', 'a-stale')
    },
    30_000,
  )
  assert.equal(againA.label, 'a', 'user-a deve hit no próprio cache')
  assert.equal(loadsA, 1, 'loader de A não deve rodar de novo')

  const againB = await loadWithPersonalizedSnapshotCache(
    'uc-resolved',
    'user-b',
    async () => {
      loadsB += 1
      return fakeSnapshot('user-b', 'uc-resolved', 'b-stale')
    },
    30_000,
  )
  assert.equal(againB.label, 'b')
  assert.equal(loadsB, 1)

  invalidateLearningEngineSnapshotCache('uc-resolved', 'user-a')
  assert.deepEqual(
    listSnapshotCacheKeysForTests(),
    ['user-b:uc-resolved'],
    'invalidate(userId) limpa só o usuário',
  )

  clearLearningEngineSnapshotCache()
  assert.deepEqual(listSnapshotCacheKeysForTests(), [])

  console.log('ok — isolamento cross-user + dual-key + invalidate')
  console.log('ok — snapshot-cache fail closed (PR-01)')
}

run().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
