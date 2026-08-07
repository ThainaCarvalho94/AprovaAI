/**
 * PR-KL-03 — Aggregates & Freeze Rules.
 * AT-05 Freeze immutability · current uniqueness · chunk ownership · soft delete.
 * Executar: npm run test:kl-freeze
 */
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  KL_ASSET_SURFACE,
  KL_CHUNK_OWNERSHIP,
  KL_CORE,
  KL_DOCUMENT_AGGREGATE,
  KL_VERSION_AGGREGATE,
  KL_VERSION_STATE_TRANSITIONS,
  KlInvariantError,
  applyVersionContentPatch,
  assertAssetNotOnSurface,
  assertChunkNotReassigned,
  assertChunkOrdering,
  assertChunkUpdateAllowed,
  assertSingleCurrent,
  assertSoftDeleteOnly,
  assertUniqueCurrentAmong,
  assertUniformChunkOwnership,
  assertVersionUpdateAllowed,
  canTransitionVersion,
  createChunk,
  createDocument,
  createVersionDraft,
  freezeVersion,
  isAssetAllowedOnSurface,
  isVersionFrozen,
  requireNewVersionForStructuralChange,
  setCurrentVersion,
  softDeleteDocument,
  transitionFrozenVersion,
  transitionVersionToProcessing,
} from '../core'
import {
  KL_CORE_REPOSITORY,
  KL_CORE_REPOSITORY_CONTRACTS,
} from '../repositories/kl-core.repository'

const root = join(process.cwd())

function read(rel: string) {
  return readFileSync(join(root, rel), 'utf8')
}

function findFreezeMigration(): { path: string; sql: string } {
  const dir = join(root, 'supabase/migrations')
  assert.equal(existsSync(dir), true, 'supabase/migrations ausente')
  const files = readdirSync(dir).filter((f) => f.endsWith('.sql'))
  const match = files.find((f) => f.includes('knowledge_layer_freeze_rules'))
  assert.ok(match, 'migration knowledge_layer_freeze_rules*.sql ausente')
  const rel = `supabase/migrations/${match}`
  return { path: rel, sql: read(rel) }
}

function expectInvariant(code: string, fn: () => unknown) {
  try {
    fn()
    assert.fail(`esperava KlInvariantError ${code}`)
  } catch (err) {
    assert.ok(err instanceof KlInvariantError, 'deve ser KlInvariantError')
    assert.equal(err.code, code)
  }
}

function run() {
  // ── Identidade do core ────────────────────────────────────────────────────
  assert.equal(KL_CORE.phase, 'PR-KL-03')
  assert.equal(KL_CORE.status, 'aggregates-freeze-rules')
  assert.deepEqual([...KL_CORE.aggregateRoots], ['document', 'version'])
  assert.equal(KL_VERSION_AGGREGATE.root, 'version')
  assert.equal(KL_DOCUMENT_AGGREGATE.maxCurrent, 1)
  assert.equal(KL_CHUNK_OWNERSHIP.reassignment, 'forbidden')
  console.log('ok — Aggregate Roots Version + Document; Chunk ownership')

  // ── Freeze Rules: draft → processing → ready ──────────────────────────────
  assert.equal(canTransitionVersion('draft', 'processing'), true)
  assert.equal(canTransitionVersion('processing', 'ready'), true)
  assert.equal(canTransitionVersion('ready', 'draft'), false)
  assert.equal(canTransitionVersion('ready', 'processing'), false)
  assert.deepEqual([...KL_VERSION_STATE_TRANSITIONS.ready], [
    'superseded',
    'deprecated',
  ])

  let version = createVersionDraft({
    version_id: 'v1',
    document_id: 'd1',
    version_number: 1,
    content_hash: 'h0',
  })
  assert.equal(version.publication_state, 'draft')
  assert.equal(isVersionFrozen(version.publication_state), false)

  version = transitionVersionToProcessing(version)
  assert.equal(version.publication_state, 'processing')

  version = applyVersionContentPatch(version, { content_hash: 'h1' })
  assert.equal(version.content_hash, 'h1')

  version = freezeVersion(version)
  assert.equal(version.publication_state, 'ready')
  assert.equal(isVersionFrozen(version.publication_state), true)
  console.log('ok — Freeze Rules: draft → processing → ready (frozen)')

  // ── AT-05: Version ready imutável / append-only ───────────────────────────
  expectInvariant('VERSION_CONTENT_IMMUTABLE', () =>
    applyVersionContentPatch(version, { content_hash: 'h2' }),
  )

  expectInvariant('VERSION_CONTENT_IMMUTABLE', () =>
    assertVersionUpdateAllowed(version, {
      ...version,
      content_hash: 'mutated',
    }),
  )

  expectInvariant('VERSION_TRANSITION_FORBIDDEN', () =>
    assertVersionUpdateAllowed(version, {
      ...version,
      publication_state: 'draft',
    }),
  )

  expectInvariant('VERSION_TRANSITION_FORBIDDEN', () =>
    assertVersionUpdateAllowed(version, {
      ...version,
      publication_state: 'processing',
    }),
  )

  expectInvariant('VERSION_APPEND_ONLY', () =>
    requireNewVersionForStructuralChange(version),
  )

  // Nova Version (append-only) é o caminho legal
  const version2 = createVersionDraft({
    version_id: 'v2',
    document_id: 'd1',
    version_number: 2,
  })
  assert.equal(version2.version_number, 2)
  assert.equal(version2.publication_state, 'draft')

  // Pós-ready: apenas superseded/deprecated
  const superseded = transitionFrozenVersion(version, 'superseded')
  assert.equal(superseded.publication_state, 'superseded')
  assert.equal(isVersionFrozen(superseded.publication_state), true)
  console.log('ok — AT-05: Version ready imutável; append-only; ready ↛ draft')

  // ── Document: exatamente uma current_version ──────────────────────────────
  let document = createDocument({
    document_id: 'd1',
    workspace_id: 'w1',
    source_id: 's1',
    title: 'Edital',
    document_type: 'edital',
  })
  assert.equal(document.current_version_id, null)
  assertSingleCurrent(document)

  expectInvariant('VERSION_NOT_READY', () =>
    setCurrentVersion(document, version2),
  )

  const readyV1 = version // already ready
  document = setCurrentVersion(
    { ...document, publication_state: 'processing' },
    readyV1,
  )
  assert.equal(document.current_version_id, 'v1')
  assert.equal(document.publication_state, 'ready')
  assertSingleCurrent(document)
  assertUniqueCurrentAmong(document.document_id, [document.current_version_id])

  expectInvariant('DOCUMENT_MULTIPLE_CURRENT', () =>
    assertUniqueCurrentAmong('d1', ['v1', 'v2']),
  )

  expectInvariant('DOCUMENT_CURRENT_WRONG_DOCUMENT', () =>
    setCurrentVersion(document, {
      ...readyV1,
      document_id: 'other',
    }),
  )
  console.log('ok — unicidade de current_version + cutover só para ready')

  // ── Chunk ownership + ordering ────────────────────────────────────────────
  let preparing = createVersionDraft({
    version_id: 'v3',
    document_id: 'd1',
    version_number: 3,
  })
  preparing = transitionVersionToProcessing(preparing)

  const c0 = createChunk(preparing, {
    chunk_id: 'c0',
    version_id: 'v3',
    content: 'alpha',
    position: 0,
  })
  const c1 = createChunk(preparing, {
    chunk_id: 'c1',
    version_id: 'v3',
    content: 'beta',
    position: 1,
  })
  assertUniformChunkOwnership('v3', [c0, c1])
  assertChunkOrdering([c0, c1])

  expectInvariant('CHUNK_OWNERSHIP', () =>
    createChunk(preparing, {
      chunk_id: 'cX',
      version_id: 'other',
      content: 'x',
      position: 2,
    }),
  )

  expectInvariant('CHUNK_REASSIGNMENT', () =>
    assertChunkNotReassigned(c0, { ...c0, version_id: 'v1' }),
  )

  expectInvariant('CHUNK_ORDERING', () =>
    assertChunkOrdering([c0, { ...c1, position: 0 }]),
  )

  const frozenV3 = freezeVersion(preparing)
  expectInvariant('CHUNK_VERSION_FROZEN', () =>
    createChunk(frozenV3, {
      chunk_id: 'c2',
      version_id: 'v3',
      content: 'gamma',
      position: 2,
    }),
  )
  expectInvariant('CHUNK_VERSION_FROZEN', () =>
    assertChunkUpdateAllowed(frozenV3, c0, { ...c0, content: 'mutated' }),
  )
  console.log('ok — Chunk ⊂ Version; sem reassociação; ordering; freeze')

  // ── Soft delete ───────────────────────────────────────────────────────────
  const deleted = softDeleteDocument(document, '2026-07-31T12:00:00.000Z')
  assert.equal(deleted.publication_state, 'deleted')
  assert.equal(deleted.deleted_at, '2026-07-31T12:00:00.000Z')
  // current_version preservada (trilha histórica)
  assert.equal(deleted.current_version_id, 'v1')

  expectInvariant('SOFT_DELETE_ONLY', () => assertSoftDeleteOnly())
  expectInvariant('DOCUMENT_TRANSITION_FORBIDDEN', () =>
    setCurrentVersion(deleted, readyV1),
  )
  console.log('ok — soft delete padrão; trilha histórica preservada')

  // ── Asset interno ─────────────────────────────────────────────────────────
  assert.equal(KL_ASSET_SURFACE.public, false)
  assert.equal(isAssetAllowedOnSurface(), false)
  expectInvariant('ASSET_INTERNAL_ONLY', () =>
    assertAssetNotOnSurface('search-result'),
  )
  assert.equal(KL_CORE_REPOSITORY.assetSurface, 'internal-only')
  console.log('ok — Asset permanece interno (fora de superfície)')

  // ── Repository contracts ──────────────────────────────────────────────────
  assert.equal(KL_CORE_REPOSITORY.operations, 'contracts')
  assert.equal(KL_CORE_REPOSITORY.exposesSearch, false)
  assert.equal(KL_CORE_REPOSITORY.exposesPublicApi, false)
  assert.ok(KL_CORE_REPOSITORY_CONTRACTS.version.includes('freeze'))
  assert.ok(KL_CORE_REPOSITORY_CONTRACTS.document.includes('setCurrentVersion'))
  assert.ok(KL_CORE_REPOSITORY_CONTRACTS.chunk.includes('append'))
  assert.ok(KL_CORE_REPOSITORY_CONTRACTS.asset.includes('associate'))

  const coreRepoSrc = read('knowledge_layer/repositories/kl-core.repository.ts')
  assert.doesNotMatch(coreRepoSrc, /from\s+['"]@\/learning_engine/)
  assert.doesNotMatch(coreRepoSrc, /\.from\(|select\s+|insert\s+|supabase/i)
  assert.doesNotMatch(
    coreRepoSrc,
    /from\s+['"][^'"]*(ocr|embedding|search)[^'"]*['"]/i,
  )
  console.log('ok — contratos de repository sem queries / sem Search')

  // ── Migration física de Freeze ────────────────────────────────────────────
  const { path: migrationPath, sql } = findFreezeMigration()
  console.log(`ok — migration encontrada: ${migrationPath}`)
  assert.match(sql, /enforce_version_freeze/)
  assert.match(sql, /ready nunca volta para draft\/processing/i)
  assert.match(sql, /CHUNK_REASSIGNMENT/)
  assert.match(sql, /enforce_document_current_version/)
  assert.match(sql, /SOFT_DELETE_ONLY/)
  assert.doesNotMatch(sql, /create\s+schema\s+kl_search/i)
  assert.doesNotMatch(sql, /\bembedding\b/i)
  console.log('ok — DDL Freeze Rules (Version/Chunk/current/soft-delete)')

  // ── Barrel público sem expor Aggregates ───────────────────────────────────
  const barrel = read('knowledge_layer/index.ts')
  assert.doesNotMatch(barrel, /from\s+['"]\.\/core/)
  assert.doesNotMatch(barrel, /freezeVersion|KL_CORE_REPOSITORY/)
  assert.match(barrel, /PR-KL-03|aggregates-freeze|freeze-rules/)

  const packageJson = read('package.json')
  assert.match(packageJson, /"test:kl-freeze"/)

  // Invariantes do Aggregate preservados no fechamento
  assert.equal(KL_DOCUMENT_AGGREGATE.softDeleteDefault, true)
  assert.equal(KL_VERSION_AGGREGATE.appendOnlyAfterFreeze, true)
  assert.equal(KL_CHUNK_OWNERSHIP.freezesWithParent, true)

  console.log('ok — kl-freeze (PR-KL-03) — AT-05 / Aggregates & Freeze Rules')
}

run()
