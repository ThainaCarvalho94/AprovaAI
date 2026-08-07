/**
 * PR-SR-04 — Search Index Pipeline lifecycle.
 * AT-SR-02* (índice) — Search ↛ write kl_core · lifecycle derivado.
 *
 * Valida:
 * - índice criado apenas após embedding ativo
 * - um índice ativo por projeção
 * - obsolete correto
 * - rebuild preserva histórico
 * - kl_core permanece somente leitura
 * - dependência unidirecional preservada
 * - Search / Retrieval / Assembly permanecem ortogonais ao lifecycle de índice
 *
 * Executar: npm run test:kl-search-index
 * Suite completa: npm run test:kl
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { KL_SEARCH_REPOSITORY } from '../repositories/kl-search.repository'
import {
  createFreezeSignalStore,
  createInMemoryEmbeddingRepository,
  createInMemorySearchIndexRepository,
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
  // ── Meta de fase ──────────────────────────────────────────────────────────
  // Index lifecycle permanece válido sob PR-SR-05…09 (não altera Index).
  assert.ok(
    SEARCH_RUNTIME_META.phase === 'PR-SR-09' ||
      SEARCH_RUNTIME_META.phase === 'PR-SR-08' ||
      SEARCH_RUNTIME_META.phase === 'PR-SR-07' ||
      SEARCH_RUNTIME_META.phase === 'PR-SR-06' ||
      SEARCH_RUNTIME_META.phase === 'PR-SR-05' ||
      SEARCH_RUNTIME_META.phase === 'PR-SR-04',
  )
  assert.equal(SEARCH_RUNTIME_META.embeddings, true)
  assert.equal(SEARCH_RUNTIME_META.indexing, true)
  assert.equal(SEARCH_RUNTIME_META.realIndexProvider, false)
  assert.ok(
    KL_SEARCH_REPOSITORY.phase === 'PR-SR-04' ||
      KL_SEARCH_REPOSITORY.phase === 'PR-SR-05',
  )
  assert.equal(
    KL_SEARCH_REPOSITORY.operations,
    'embedding-and-index-lifecycle',
  )
  assert.equal(KL_SEARCH_REPOSITORY.writesCanonical, false)
  assert.equal(KL_SEARCH_REPOSITORY.uniqueActivePerProjection, true)
  console.log('ok — meta PR-SR-04 / search-index-pipeline')

  const embeddingRepository = createInMemoryEmbeddingRepository()
  const searchIndexRepository = createInMemorySearchIndexRepository()
  const freezeSignals = createFreezeSignalStore()
  const provider = createPlaceholderEmbeddingProvider()
  const runtime = createSearchRuntime({
    embeddingRepository,
    searchIndexRepository,
    embeddingProvider: provider,
    freezeSignals,
  })
  const emb = runtime.embedding
  const idx = runtime.index

  const versionId = 'ver-ready-1'
  const chunkId = 'chunk-1'
  const space = 'default'
  const projection = {
    workspace_id: 'ws-1',
    document_id: 'doc-1',
    version_id: versionId,
    chunk_id: chunkId,
    scope: 'scope-a',
    view_type: 'structural' as const,
    semantic_space: space,
  }

  // ── Índice bloqueado sem Embedding Active ─────────────────────────────────
  await assert.rejects(
    () => idx.scheduleIndex(projection),
    (err: unknown) =>
      err instanceof KlSearchError && err.code === 'EMBEDDING_ACTIVE_REQUIRED',
    'scheduleIndex sem embedding active deve falhar',
  )
  await assert.rejects(
    () => idx.ensureProjection(projection),
    (err: unknown) =>
      err instanceof KlSearchError && err.code === 'EMBEDDING_ACTIVE_REQUIRED',
    'ensureProjection sem embedding active deve falhar',
  )
  console.log('ok — índice criado apenas após embedding ativo')

  // ── Embedding Active → Index Pending → build → Active ─────────────────────
  emb.onFreeze(versionId)
  const embedding = await emb.ensureForChunk(chunkId, versionId, space)
  assert.equal(embedding.status, 'active')

  const pending = await idx.scheduleIndex(projection)
  assert.equal(pending.status, 'pending')
  assert.equal(pending.chunk_id, chunkId)
  assert.equal(pending.version_id, versionId)
  assert.equal(pending.embedding_id, embedding.embedding_id)
  assert.equal(pending.view_type, 'structural')
  assert.ok(pending.index_generation)

  const built = await idx.buildIndex(pending.index_id)
  assert.equal(built.status, 'pending')
  assert.equal(
    searchIndexRepository.findById(pending.index_id)?.metadata.built,
    true,
  )

  const active = await idx.activateIndex(pending.index_id)
  assert.equal(active.status, 'active')
  assert.equal(
    searchIndexRepository.findActive({
      version_id: versionId,
      view_type: 'structural',
      scope: 'scope-a',
      chunk_id: chunkId,
    })?.search_index_id,
    active.index_id,
  )
  console.log('ok — lifecycle Embedding Active → pending → build → active')

  // ── Um índice ativo por projeção ──────────────────────────────────────────
  const rebuilt = await idx.rebuildIndex(projection)
  assert.equal(rebuilt.status, 'active')
  assert.notEqual(rebuilt.index_id, active.index_id)

  const actives = searchIndexRepository
    .listByProjection({
      version_id: versionId,
      view_type: 'structural',
      scope: 'scope-a',
      chunk_id: chunkId,
    })
    .filter((r) => r.status === 'active')
  assert.equal(actives.length, 1, 'apenas um active por projeção')
  assert.equal(actives[0]?.search_index_id, rebuilt.index_id)

  const previous = searchIndexRepository.findById(active.index_id)
  assert.equal(previous?.status, 'obsolete')
  console.log('ok — apenas um índice ativo por projeção; rebuild obsoleta o anterior')

  // ── Rebuild preserva histórico ────────────────────────────────────────────
  const history = searchIndexRepository.listByProjection({
    version_id: versionId,
    view_type: 'structural',
    scope: 'scope-a',
    chunk_id: chunkId,
  })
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
    history.every((r) => r.search_index_id && r.index_generation),
    'cada geração tem identidade própria',
  )
  console.log('ok — rebuild preserva histórico (append-only)')

  // ── obsolete aplicado corretamente ────────────────────────────────────────
  const other = await idx.ensureProjection({
    ...projection,
    scope: 'scope-b',
  })
  assert.equal(other.status, 'active')
  assert.equal(other.scope, 'scope-b')

  const obsoleted = await idx.obsoleteIndex(other.index_id)
  assert.equal(obsoleted.status, 'obsolete')
  assert.equal(
    searchIndexRepository.findActive({
      version_id: versionId,
      view_type: 'structural',
      scope: 'scope-b',
      chunk_id: chunkId,
    }),
    null,
  )
  assert.equal(
    searchIndexRepository.findActive({
      version_id: versionId,
      view_type: 'structural',
      scope: 'scope-a',
      chunk_id: chunkId,
    })?.search_index_id,
    rebuilt.index_id,
    'obsolete em outro scope não afeta active da projeção original',
  )
  console.log('ok — obsolete corretamente aplicado')

  // ── rebuildForVersion preserva âncoras e histórico ────────────────────────
  const viaVersion = await idx.rebuildForVersion(versionId)
  assert.equal(viaVersion.status, 'active')
  assert.equal(viaVersion.version_id, versionId)
  const afterVersionRebuild = searchIndexRepository.listByVersion(versionId)
  assert.ok(afterVersionRebuild.length >= 3)
  console.log('ok — rebuildForVersion funcional com projeções prévias')

  // ── Index não gera embeddings / não altera EmbeddingService ────────────────
  const embCountBefore = embeddingRepository.listByChunk(chunkId).length
  await idx.ensureProjection(projection)
  assert.equal(
    embeddingRepository.listByChunk(chunkId).length,
    embCountBefore,
    'Index não cria embeddings',
  )

  const idxServiceSrc = read(
    'knowledge_layer/search/services/index.service.ts',
  )
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*$/gm, '')
  assert.doesNotMatch(
    idxServiceSrc,
    /createEmbeddingService|scheduleEmbedding|generateEmbedding|activateEmbedding/,
    'IndexService não altera EmbeddingService',
  )
  assert.doesNotMatch(
    idxServiceSrc,
    /from\s+['"](?:\.\.\/)+(?:core|processing|repositories)/,
    'IndexService não importa core/processing/repositories',
  )
  console.log('ok — Index consome embeddings; não gera nem altera EmbeddingService')

  // ── kl_core somente leitura + dependência unidirecional ───────────────────
  assert.equal(KL_SEARCH_REPOSITORY.writesCanonical, false)
  assert.equal(KL_SEARCH_REPOSITORY.writesProcessing, false)
  assert.equal(KL_SEARCH_REPOSITORY.readsCanonical, true)

  const repoSrc = read('knowledge_layer/repositories/kl-search.repository.ts')
  assert.doesNotMatch(
    repoSrc,
    /writesCanonical:\s*true|updateContent|freeze\(|setCurrentVersion/,
    'kl-search repo não muta canônico',
  )
  assert.match(repoSrc, /KlSearchIndexRepositoryContract/)
  assert.match(repoSrc, /uniqueActivePerProjection/)

  const searchFiles = [
    'knowledge_layer/search/services/index.service.ts',
    'knowledge_layer/search/internal/search-index-repository.port.ts',
    'knowledge_layer/search/internal/index-provider.ts',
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
      /\b(rank|bm25|cosine|fts|opensearch|pgvector)\b/i,
      `sem Search/Ranking: ${file}`,
    )
  }

  const providerSrc = read(
    'knowledge_layer/search/internal/index-provider.ts',
  )
  assert.match(providerSrc, /export type IndexProvider/)
  assert.doesNotMatch(
    providerSrc,
    /export function create|async build/,
    'IndexProvider é contrato apenas — sem implementação real',
  )
  console.log('ok — kl_core read-only; dependência unidirecional; provider contrato-only')

  // ── Search + Retrieval + Assembly wired (PR-SR-05/06/07) ──────────────────
  const searchEmpty = await runtime.search.locate({
    query: 'x',
    scope: { workspace_id: 'w', scope: null },
  })
  assert.equal(searchEmpty.empty, true)
  const retrievalSet = await runtime.retrieval.select({
    need: 'x',
    scope: { workspace_id: 'ws-1', scope: 'scope-a' },
  })
  assert.equal(typeof retrievalSet.empty, 'boolean')
  assert.ok(Array.isArray(retrievalSet.selected))
  const assembled = await runtime.assembly.assemble({
    need: 'x',
    scope: { workspace_id: 'ws-1', scope: 'scope-a' },
    retrieval_set: retrievalSet,
  })
  assert.equal(typeof assembled.empty, 'boolean')
  assert.ok(Array.isArray(assembled.items))
  console.log('ok — Search + Retrieval + Context Assembly wired')

  // ── Foundation Runtime preservada ─────────────────────────────────────────
  const foundationMeta = read('knowledge_layer/services/runtime-meta.ts')
  assert.match(foundationMeta, /foundation-runtime-complete/)
  assert.doesNotMatch(foundationMeta, /search-runtime|search-index-pipeline/)

  const publicBarrel = read('knowledge_layer/index.ts')
  assert.doesNotMatch(publicBarrel, /from\s+['"]\.\/search/)
  console.log('ok — Foundation Runtime e barrel público preservados')

  console.log(
    'ok — kl-search-index-lifecycle (PR-SR-04) — Search Index Runtime',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
