/**
 * PR-SR-05 — Retrieval Engine.
 * AT-SR-03* — Locate → Select → RetrievalSet (sem IA).
 *
 * Valida:
 * - localizar apenas índices ativos
 * - ignorar pending
 * - ignorar obsolete
 * - resolver referências canônicas
 * - produzir RetrievalSet consistente
 * - preservar dependência unidirecional
 * - SearchService wired via Retrieval (PR-SR-07)
 * - Retrieval permanece inalterado sob PR-SR-06 (Assembly não altera Select)
 *
 * Executar: npm run test:kl-search-retrieval
 * Suite completa: npm run test:kl
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { KL_SEARCH_REPOSITORY } from '../repositories/kl-search.repository'
import {
  createFreezeSignalStore,
  createIdentityCanonicalResolver,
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

function stripComments(src: string) {
  return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')
}

async function run() {
  // ── Meta de fase (Retrieval permanece válido sob PR-SR-06…09) ─────────────
  assert.ok(
    SEARCH_RUNTIME_META.phase === 'PR-SR-09' ||
      SEARCH_RUNTIME_META.phase === 'PR-SR-08' ||
      SEARCH_RUNTIME_META.phase === 'PR-SR-07' ||
      SEARCH_RUNTIME_META.phase === 'PR-SR-06' ||
      SEARCH_RUNTIME_META.phase === 'PR-SR-05',
  )
  assert.equal(SEARCH_RUNTIME_META.embeddings, true)
  assert.equal(SEARCH_RUNTIME_META.indexing, true)
  assert.equal(SEARCH_RUNTIME_META.retrieval, true)
  assert.equal(SEARCH_RUNTIME_META.semanticRetrieval, false)
  assert.equal(KL_SEARCH_REPOSITORY.writesCanonical, false)
  console.log('ok — meta Retrieval Engine preservado')

  const embeddingRepository = createInMemoryEmbeddingRepository()
  const searchIndexRepository = createInMemorySearchIndexRepository()
  const freezeSignals = createFreezeSignalStore()
  const provider = createPlaceholderEmbeddingProvider()
  const sourceByDocument = new Map<string, string | null>([
    ['doc-1', 'src-1'],
    ['doc-2', 'src-2'],
  ])
  const canonical = createIdentityCanonicalResolver(sourceByDocument)

  const runtime = createSearchRuntime({
    embeddingRepository,
    searchIndexRepository,
    embeddingProvider: provider,
    freezeSignals,
    canonicalRead: canonical,
  })
  const emb = runtime.embedding
  const idx = runtime.index
  const retrieval = runtime.retrieval

  const versionId = 'ver-ret-1'
  const scope = {
    workspace_id: 'ws-1',
    scope: 'scope-a',
  }

  // ── Preparar Embedding Active + Index Active (chunk A) ────────────────────
  emb.onFreeze(versionId)
  const embA = await emb.ensureForChunk('chunk-a', versionId, 'default')
  assert.equal(embA.status, 'active')

  const indexA = await idx.ensureProjection({
    workspace_id: 'ws-1',
    document_id: 'doc-1',
    version_id: versionId,
    chunk_id: 'chunk-a',
    scope: 'scope-a',
    view_type: 'structural',
    semantic_space: 'default',
  })
  assert.equal(indexA.status, 'active')

  // ── Segundo active (chunk B) ──────────────────────────────────────────────
  const embB = await emb.ensureForChunk('chunk-b', versionId, 'default')
  const indexB = await idx.ensureProjection({
    workspace_id: 'ws-1',
    document_id: 'doc-2',
    version_id: versionId,
    chunk_id: 'chunk-b',
    scope: 'scope-a',
    view_type: 'structural',
    semantic_space: 'default',
  })
  assert.equal(indexB.status, 'active')
  assert.equal(embB.status, 'active')

  // ── Pending ignorado ──────────────────────────────────────────────────────
  const pendingIndex = searchIndexRepository.insertPending({
    search_index_id: 'idx-pending-1',
    workspace_id: 'ws-1',
    scope: 'scope-a',
    version_id: versionId,
    document_id: 'doc-pending',
    chunk_id: 'chunk-pending',
    view_type: 'structural',
    index_generation: 'gen-pending',
    embedding_id: embA.embedding_id,
  })
  assert.equal(pendingIndex.status, 'pending')

  // ── Obsolete ignorado ─────────────────────────────────────────────────────
  const obsoleteIndex = searchIndexRepository.insertPending({
    search_index_id: 'idx-obsolete-1',
    workspace_id: 'ws-1',
    scope: 'scope-a',
    version_id: versionId,
    document_id: 'doc-obsolete',
    chunk_id: 'chunk-obsolete',
    view_type: 'structural',
    index_generation: 'gen-obsolete',
    embedding_id: embA.embedding_id,
  })
  searchIndexRepository.markBuilt(obsoleteIndex.search_index_id, {
    metadata: { built: true },
  })
  searchIndexRepository.activateExclusive(obsoleteIndex.search_index_id)
  // activateExclusive obsoleta o active anterior da mesma projeção —
  // usamos obsoleteIndex em projeção distinta (chunk-obsolete). Marcar obsolete:
  searchIndexRepository.markObsolete(obsoleteIndex.search_index_id)
  assert.equal(
    searchIndexRepository.findById(obsoleteIndex.search_index_id)?.status,
    'obsolete',
  )

  // ── locate: apenas ativos ─────────────────────────────────────────────────
  const located = await retrieval.locate({
    need: 'cobertura estrutural',
    scope,
  })
  assert.ok(located.length >= 2, 'deve localizar ≥2 ativos')
  const locatedChunks = new Set(located.map((h) => h.chunk_id))
  assert.equal(locatedChunks.has('chunk-a'), true)
  assert.equal(locatedChunks.has('chunk-b'), true)
  assert.equal(locatedChunks.has('chunk-pending'), false, 'ignora pending')
  assert.equal(locatedChunks.has('chunk-obsolete'), false, 'ignora obsolete')
  for (const hit of located) {
    assert.equal(hit.origin, 'search_index_active')
    assert.equal(typeof hit.structural_score, 'number')
    assert.ok(
      !('search_index_id' in hit) && !('index_id' in hit),
      'nunca expõe referência física de índice',
    )
    assert.ok(
      !('embedding_id' in hit),
      'nunca expõe embedding_id como destino',
    )
  }
  console.log('ok — locate apenas índices ativos; ignora pending/obsolete')

  // ── select → RetrievalSet canônico ────────────────────────────────────────
  const set = await retrieval.select({
    need: 'cobertura estrutural',
    scope,
    limit: 10,
  })
  assert.equal(set.empty, false)
  assert.equal(set.scope.workspace_id, 'ws-1')
  assert.equal(set.scope.scope, 'scope-a')
  assert.ok(set.selected.length >= 2)

  for (const item of set.selected) {
    assert.ok(item.ref.chunk_id)
    assert.ok(item.ref.version_id)
    assert.ok(item.ref.document_id)
    assert.equal(item.chunk_id, item.ref.chunk_id)
    assert.equal(item.version_id, item.ref.version_id)
    assert.equal(item.document_id, item.ref.document_id)
    assert.equal(item.origin, 'search_index_active')
    assert.equal(typeof item.structural_score, 'number')
    assert.ok(item.metadata)
    assert.ok(
      !('search_index_id' in item) && !('index_id' in item.ref),
      'RetrievalSet sem refs físicas kl_search',
    )
  }

  const hitA = set.selected.find((h) => h.chunk_id === 'chunk-a')
  const hitB = set.selected.find((h) => h.chunk_id === 'chunk-b')
  assert.ok(hitA)
  assert.ok(hitB)
  assert.equal(hitA.ref.source_id, 'src-1', 'resolve source canônico')
  assert.equal(hitB.ref.source_id, 'src-2')
  console.log('ok — resolveCanonicalRefs + RetrievalSet consistente')

  // ── limit estrutural ──────────────────────────────────────────────────────
  const limited = await retrieval.select({
    need: 'limitado',
    scope,
    limit: 1,
  })
  assert.equal(limited.selected.length, 1)
  assert.equal(limited.empty, false)
  console.log('ok — select respeita limit estrutural')

  // ── scope sem ativos → empty ──────────────────────────────────────────────
  const emptySet = await retrieval.select({
    need: 'vazio',
    scope: { workspace_id: 'ws-1', scope: 'scope-inexistente' },
  })
  assert.equal(emptySet.empty, true)
  assert.equal(emptySet.selected.length, 0)
  console.log('ok — RetrievalSet vazio quando não há índice active no scope')

  // ── Embedding obsolete torna índice inelegível ────────────────────────────
  await emb.obsolete(embB.embedding_id)
  assert.equal(
    embeddingRepository.findById(embB.embedding_id)?.status,
    'obsolete',
  )
  const afterObsoleteEmb = await retrieval.locate({
    need: 'após obsolete embedding',
    scope,
  })
  const afterChunks = new Set(afterObsoleteEmb.map((h) => h.chunk_id))
  assert.equal(afterChunks.has('chunk-b'), false, 'exige Embedding Active')
  assert.equal(afterChunks.has('chunk-a'), true)
  console.log('ok — índice active sem Embedding Active é ignorado')

  // ── Search wired via Retrieval; Assembly não altera Retrieval ─────────────
  const searchEmpty = await runtime.search.locate({
    query: 'x',
    scope: { workspace_id: 'w', scope: null },
  })
  assert.equal(searchEmpty.empty, true)
  assert.doesNotMatch(
    stripComments(read('knowledge_layer/search/services/retrieval.service.ts')),
    /\b(assemble|groupByDocument|buildContext)\b/,
    'Retrieval não implementa Assembly',
  )
  console.log('ok — SearchService wired; Retrieval intocado por Assembly')

  // ── Sem Assembly / IA / mutação ───────────────────────────────────────────
  const retrievalSrc = stripComments(
    read('knowledge_layer/search/services/retrieval.service.ts'),
  )
  assert.doesNotMatch(
    retrievalSrc,
    /\b(assemble|openai|llm|prompt|bm25|cosine|pgvector)\b/i,
    'Retrieval sem Assembly / IA / ranking semântico',
  )
  assert.doesNotMatch(
    retrievalSrc,
    /insertPending|activateExclusive|markObsolete|scheduleIndex|scheduleEmbedding/,
    'Retrieval apenas lê — não muta índices/embeddings',
  )
  assert.match(retrievalSrc, /locate/)
  assert.match(retrievalSrc, /select/)
  assert.match(retrievalSrc, /resolveCanonicalRefs/)
  assert.match(retrievalSrc, /buildRetrievalSet/)

  const strategySrc = read(
    'knowledge_layer/search/internal/retrieval-strategy-provider.ts',
  )
  assert.match(strategySrc, /export type RetrievalStrategyProvider/)
  assert.doesNotMatch(
    stripComments(strategySrc),
    /\b(openai|llm|embedding_vector|cosine|bm25)\b/i,
    'strategy sem semântica / IA',
  )
  console.log('ok — providers = abstração estrutural; sem IA')

  // ── Dependência unidirecional + kl_core read-only ─────────────────────────
  assert.equal(KL_SEARCH_REPOSITORY.writesCanonical, false)
  assert.equal(KL_SEARCH_REPOSITORY.readsCanonical, true)

  const searchFiles = [
    'knowledge_layer/search/services/retrieval.service.ts',
    'knowledge_layer/search/internal/canonical-read.port.ts',
    'knowledge_layer/search/internal/retrieval-strategy-provider.ts',
  ]
  for (const file of searchFiles) {
    const src = stripComments(read(file))
    assert.doesNotMatch(
      src,
      /from\s+['"](?:\.\.\/)+(?:core|processing|repositories)/,
      `dependência unidirecional: ${file}`,
    )
    assert.doesNotMatch(
      src,
      /from\s+['"]@\/lib\/supabase|createClient\(/,
      `sem SQL/DB: ${file}`,
    )
  }

  const foundationMeta = read('knowledge_layer/services/runtime-meta.ts')
  assert.match(foundationMeta, /foundation-runtime-complete/)
  assert.doesNotMatch(foundationMeta, /retrieval-engine|search-runtime/)

  const publicBarrel = read('knowledge_layer/index.ts')
  assert.doesNotMatch(publicBarrel, /from\s+['"]\.\/search/)
  console.log('ok — kl_core read-only; Foundation e barrel público preservados')

  // ── Pipelines anteriores intocados em responsabilidade ────────────────────
  assert.equal(
    stripComments(read('knowledge_layer/search/services/embedding.service.ts'))
      .includes('createRetrievalService'),
    false,
  )
  assert.equal(
    stripComments(read('knowledge_layer/search/services/index.service.ts'))
      .includes('createRetrievalService'),
    false,
  )
  console.log('ok — Embedding / Index pipelines não alterados em responsabilidade')

  console.log('ok — kl-search-retrieval (PR-SR-05) — Retrieval Engine')
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
