/**
 * PR-SR-03 — Embedding Pipeline lifecycle.
 * AT-SR-02 (âncora parcial) — Search ↛ write kl_core · lifecycle derivado.
 *
 * Valida:
 * - pipeline só após Freeze
 * - um único embedding active por (chunk_id, semantic_space)
 * - obsolete correto
 * - rebuild preserva histórico
 * - kl_core permanece somente leitura
 * - provider abstrato (sem OpenAI / sem rede)
 *
 * Executar: npm run test:kl-search-embedding
 * Suite completa: npm run test:kl
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { KL_SEARCH_REPOSITORY } from '../repositories/kl-search.repository'
import {
  createFreezeSignalStore,
  createInMemoryEmbeddingRepository,
  createPlaceholderEmbeddingProvider,
  createSearchRuntime,
  KlSearchError,
  SEARCH_RUNTIME_META,
} from '../search'

const root = join(process.cwd())

function read(rel: string) {
  return readFileSync(join(root, rel), 'utf8')
}

async function run() {
  // ── Meta de fase (Embedding permanece válido sob PR-SR-05) ────────────────
  assert.equal(SEARCH_RUNTIME_META.embeddings, true)
  assert.equal(SEARCH_RUNTIME_META.indexing, true)
  assert.equal(SEARCH_RUNTIME_META.retrieval, true)
  assert.equal(SEARCH_RUNTIME_META.realEmbeddingProvider, false)
  assert.equal(KL_SEARCH_REPOSITORY.writesCanonical, false)
  assert.equal(KL_SEARCH_REPOSITORY.uniqueActivePerChunkSpace, true)
  assert.ok(
    KL_SEARCH_REPOSITORY.contracts.embedding.includes('activateExclusive'),
  )
  console.log('ok — meta Embedding pipeline preservado sob Search Index Runtime')

  const repository = createInMemoryEmbeddingRepository()
  const freezeSignals = createFreezeSignalStore()
  const provider = createPlaceholderEmbeddingProvider()
  const runtime = createSearchRuntime({
    embeddingRepository: repository,
    embeddingProvider: provider,
    freezeSignals,
  })
  const emb = runtime.embedding

  const versionId = 'ver-ready-1'
  const chunkId = 'chunk-1'
  const space = 'default'

  // ── Pipeline bloqueado antes do Freeze ────────────────────────────────────
  await assert.rejects(
    () =>
      emb.scheduleEmbedding({
        chunk_id: chunkId,
        version_id: versionId,
        semantic_space: space,
      }),
    (err: unknown) =>
      err instanceof KlSearchError && err.code === 'FREEZE_REQUIRED',
    'schedule sem Freeze deve falhar',
  )
  await assert.rejects(
    () => emb.ensureForChunk(chunkId, versionId, space),
    (err: unknown) =>
      err instanceof KlSearchError && err.code === 'FREEZE_REQUIRED',
    'ensureForChunk sem Freeze deve falhar',
  )
  console.log('ok — pipeline iniciado apenas após Freeze')

  // ── Freeze signal → schedule → generate → activate ────────────────────────
  emb.onFreeze(versionId)
  assert.equal(freezeSignals.hasFreezeCompleted(versionId), true)

  const pending = await emb.scheduleEmbedding({
    chunk_id: chunkId,
    version_id: versionId,
    semantic_space: space,
  })
  assert.equal(pending.status, 'pending')
  assert.equal(pending.chunk_id, chunkId)
  assert.equal(pending.version_id, versionId)
  assert.equal(pending.semantic_space, space)
  assert.equal(pending.model_ref, null)

  const generated = await emb.generateEmbedding(pending.embedding_id)
  assert.equal(generated.status, 'pending')
  assert.equal(generated.model_ref, 'placeholder://embedding-provider/v1')

  const active = await emb.activateEmbedding(pending.embedding_id)
  assert.equal(active.status, 'active')
  assert.equal(
    repository.findActive(chunkId, space)?.embedding_id,
    active.embedding_id,
  )
  console.log('ok — lifecycle Freeze → pending → generate → active')

  // ── Apenas um embedding ativo por (chunk, space) ──────────────────────────
  const rebuilt = await emb.rebuildEmbedding({
    chunk_id: chunkId,
    version_id: versionId,
    semantic_space: space,
  })
  assert.equal(rebuilt.status, 'active')
  assert.notEqual(rebuilt.embedding_id, active.embedding_id)

  const actives = repository
    .listByChunk(chunkId)
    .filter((r) => r.status === 'active' && r.semantic_space === space)
  assert.equal(actives.length, 1, 'apenas um active por (chunk, space)')
  assert.equal(actives[0]?.embedding_id, rebuilt.embedding_id)

  const previous = repository.findById(active.embedding_id)
  assert.equal(previous?.status, 'obsolete')
  console.log('ok — apenas um embedding ativo; rebuild obsoleta o anterior')

  // ── Rebuild preserva histórico ────────────────────────────────────────────
  const history = repository.listByChunk(chunkId)
  assert.ok(history.length >= 2, 'histórico com ≥2 registros')
  assert.ok(
    history.some((r) => r.status === 'obsolete'),
    'histórico contém obsolete',
  )
  assert.ok(
    history.some((r) => r.status === 'active'),
    'histórico contém active atual',
  )
  assert.ok(
    history.every((r) => r.embedding_id),
    'cada geração tem identidade própria',
  )
  console.log('ok — rebuild preserva histórico (append-only)')

  // ── obsolete aplicado corretamente ────────────────────────────────────────
  const other = await emb.ensureForChunk(chunkId, versionId, 'alt-space')
  assert.equal(other.status, 'active')
  assert.equal(other.semantic_space, 'alt-space')

  const obsoleted = await emb.obsoleteEmbedding(other.embedding_id)
  assert.equal(obsoleted.status, 'obsolete')
  assert.equal(repository.findActive(chunkId, 'alt-space'), null)
  assert.equal(
    repository.findActive(chunkId, space)?.embedding_id,
    rebuilt.embedding_id,
    'obsolete em outro space não afeta active do space original',
  )
  console.log('ok — obsolete corretamente aplicado')

  // ── Sem Chunk → sem Embedding ─────────────────────────────────────────────
  await assert.rejects(
    () =>
      emb.scheduleEmbedding({
        chunk_id: '',
        version_id: versionId,
      }),
    (err: unknown) =>
      err instanceof KlSearchError && err.code === 'CHUNK_REQUIRED',
  )
  console.log('ok — I14: sem Chunk → sem Embedding')

  // ── kl_core somente leitura ───────────────────────────────────────────────
  assert.equal(KL_SEARCH_REPOSITORY.writesCanonical, false)
  assert.equal(KL_SEARCH_REPOSITORY.writesProcessing, false)
  assert.equal(KL_SEARCH_REPOSITORY.readsCanonical, true)

  const repoSrc = read('knowledge_layer/repositories/kl-search.repository.ts')
  assert.doesNotMatch(
    repoSrc,
    /writesCanonical:\s*true|updateContent|freeze\(|setCurrentVersion/,
    'kl-search repo não muta canônico',
  )

  const embServiceSrc = read(
    'knowledge_layer/search/services/embedding.service.ts',
  ).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')
  assert.doesNotMatch(
    embServiceSrc,
    /from\s+['"](?:\.\.\/)+(?:core|processing|repositories)/,
    'EmbeddingService não importa core/processing/repositories',
  )
  assert.doesNotMatch(
    embServiceSrc,
    /\b(KL_CORE_REPOSITORY|freezeVersion|updateContent)\b/,
    'EmbeddingService não toca kl_core',
  )

  const searchFiles = [
    'knowledge_layer/search/services/embedding.service.ts',
    'knowledge_layer/search/internal/embedding-repository.port.ts',
    'knowledge_layer/search/internal/embedding-provider.ts',
  ]
  for (const file of searchFiles) {
    const src = read(file)
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\/\/.*$/gm, '')
    assert.doesNotMatch(
      src,
      /\bopenai\b|\bfetch\s*\(|https:\/\//i,
      `sem I/O externo: ${file}`,
    )
    assert.doesNotMatch(
      src,
      /\b(embedding_vector|pgvector|vector\s*\[)\b/i,
      `sem vetor físico: ${file}`,
    )
  }
  console.log('ok — kl_core read-only; provider abstrato sem rede/vetor')

  // ── Search + Retrieval wired (PR-SR-05/07) sem mutar Embedding ────────────
  const searchEmpty = await runtime.search.locate({
    query: 'x',
    scope: { workspace_id: 'w', scope: null },
  })
  assert.equal(searchEmpty.empty, true)
  const retrievalSet = await runtime.retrieval.select({
    need: 'x',
    scope: { workspace_id: 'w', scope: null },
  })
  assert.equal(retrievalSet.empty, true)
  console.log('ok — Search+Retrieval Engine wired (read-only)')

  // ── Foundation Runtime preservada ─────────────────────────────────────────
  const foundationMeta = read('knowledge_layer/services/runtime-meta.ts')
  assert.match(foundationMeta, /foundation-runtime-complete/)
  assert.doesNotMatch(foundationMeta, /search-runtime|embedding-pipeline/)

  const publicBarrel = read('knowledge_layer/index.ts')
  assert.doesNotMatch(publicBarrel, /from\s+['"]\.\/search/)
  console.log('ok — Foundation Runtime e barrel público preservados')

  console.log(
    'ok — kl-search-embedding-lifecycle (PR-SR-03) — AT-SR-02 parcial',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
