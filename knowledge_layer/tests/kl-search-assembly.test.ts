/**
 * PR-SR-06 — Context Assembly.
 * AT-SR-04* / AT-SR-05* — Organize RetrievalSet → Assembled Context (sem IA).
 *
 * Valida:
 * - Assembly aceita apenas RetrievalSet válido
 * - agrupamento por documento/versão
 * - preservação da ordem definida pelo Retrieval
 * - contexto consistente (docs/versions/chunks/refs/citations)
 * - ausência de acesso direto ao Search Index
 * - ausência de dependências proibidas
 * - SearchService wired via Retrieval (PR-SR-07)
 * - Retrieval permanece inalterado
 *
 * Executar: npm run test:kl-search-assembly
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
import type { KlRetrievalSetView } from '../search'

const root = join(process.cwd())

function read(rel: string) {
  return readFileSync(join(root, rel), 'utf8')
}

function stripComments(src: string) {
  return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')
}

async function run() {
  // ── Meta de fase ──────────────────────────────────────────────────────────
  assert.equal(SEARCH_RUNTIME_META.phase, 'PR-SR-09')
  assert.equal(SEARCH_RUNTIME_META.status, 'search-runtime-complete')
  assert.equal(SEARCH_RUNTIME_META.embeddings, true)
  assert.equal(SEARCH_RUNTIME_META.indexing, true)
  assert.equal(SEARCH_RUNTIME_META.retrieval, true)
  assert.equal(SEARCH_RUNTIME_META.contextAssembly, true)
  assert.equal(SEARCH_RUNTIME_META.searchLocate, true)
  assert.equal(SEARCH_RUNTIME_META.semanticRetrieval, false)
  assert.equal(SEARCH_RUNTIME_META.consumersWired, false)
  assert.equal(KL_SEARCH_REPOSITORY.writesCanonical, false)
  console.log('ok — meta PR-SR-09 / search-runtime-complete')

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
  const assembly = runtime.assembly

  const versionId = 'ver-asm-1'
  const scope = {
    workspace_id: 'ws-1',
    scope: 'scope-a',
  }

  // ── Preparar superfície Active (2 docs / 3 chunks) ────────────────────────
  emb.onFreeze(versionId)

  await emb.ensureForChunk('chunk-a1', versionId, 'default')
  await emb.ensureForChunk('chunk-a2', versionId, 'default')
  await emb.ensureForChunk('chunk-b1', versionId, 'default')

  await idx.ensureProjection({
    workspace_id: 'ws-1',
    document_id: 'doc-1',
    version_id: versionId,
    chunk_id: 'chunk-a1',
    scope: 'scope-a',
    view_type: 'structural',
    semantic_space: 'default',
  })
  await idx.ensureProjection({
    workspace_id: 'ws-1',
    document_id: 'doc-1',
    version_id: versionId,
    chunk_id: 'chunk-a2',
    scope: 'scope-a',
    view_type: 'structural',
    semantic_space: 'default',
  })
  await idx.ensureProjection({
    workspace_id: 'ws-1',
    document_id: 'doc-2',
    version_id: versionId,
    chunk_id: 'chunk-b1',
    scope: 'scope-a',
    view_type: 'structural',
    semantic_space: 'default',
  })

  const retrievalSet = await retrieval.select({
    need: 'cobertura estrutural',
    scope,
    limit: 10,
  })
  assert.equal(retrievalSet.empty, false)
  assert.ok(retrievalSet.selected.length >= 3)

  // ── Assembly aceita apenas RetrievalSet válido ────────────────────────────
  await assert.rejects(
    () =>
      assembly.assemble({
        need: 'x',
        scope,
        retrieval_set: null as unknown as KlRetrievalSetView,
      }),
    (err: unknown) =>
      err instanceof KlSearchError && err.code === 'INVALID_RETRIEVAL_SET',
  )
  await assert.rejects(
    () =>
      assembly.assemble({
        need: 'x',
        scope,
        retrieval_set: {
          selected: 'nope',
          scope,
          empty: true,
        } as unknown as KlRetrievalSetView,
      }),
    (err: unknown) =>
      err instanceof KlSearchError && err.code === 'INVALID_RETRIEVAL_SET',
  )
  await assert.rejects(
    () =>
      assembly.assemble({
        need: 'x',
        scope: { workspace_id: 'ws-other', scope: 'scope-a' },
        retrieval_set: retrievalSet,
      }),
    (err: unknown) =>
      err instanceof KlSearchError && err.code === 'INVALID_RETRIEVAL_SET',
  )
  console.log('ok — Assembly rejeita RetrievalSet inválido')

  // ── assemble → contexto consistente ───────────────────────────────────────
  const ctx = await assembly.assemble({
    need: 'organizar cobertura',
    scope,
    retrieval_set: retrievalSet,
    consumer_profile: 'coach',
  })

  assert.equal(ctx.empty, false)
  assert.equal(ctx.scope.workspace_id, 'ws-1')
  assert.equal(ctx.scope.scope, 'scope-a')
  assert.equal(ctx.consumer_profile, 'coach')
  assert.equal(ctx.items.length, retrievalSet.selected.length)
  assert.equal(ctx.references.length, ctx.items.length)
  assert.equal(ctx.chunks.length, ctx.items.length)
  assert.equal(ctx.citations.length, ctx.items.length)
  assert.ok(ctx.documents.length >= 2, 'agrupa ≥2 documentos')
  assert.ok(ctx.versions.length >= 1)
  assert.equal(ctx.metadata.from_retrieval_set, true)
  assert.equal(ctx.metadata.organization, 'structural')

  for (const item of ctx.items) {
    assert.ok(item.chunk_id)
    assert.ok(item.version_id)
    assert.ok(item.document_id)
    assert.ok(
      !('search_index_id' in item) && !('embedding_id' in item),
      'Assembled Context sem refs físicas kl_search',
    )
  }
  for (const citation of ctx.citations) {
    assert.equal(citation.from_retrieval_set, true)
    assert.equal(citation.organization_role, 'context_ref')
    assert.equal(typeof citation.presentation_order, 'number')
  }
  console.log('ok — contexto consistente (docs/versions/chunks/refs/citations)')

  // ── agrupamento por documento/versão ──────────────────────────────────────
  const doc1 = ctx.documents.find((d) => d.document_id === 'doc-1')
  const doc2 = ctx.documents.find((d) => d.document_id === 'doc-2')
  assert.ok(doc1)
  assert.ok(doc2)
  assert.equal(doc1.version_id, versionId)
  assert.equal(doc1.source_id, 'src-1')
  assert.equal(doc2.source_id, 'src-2')
  assert.ok(doc1.chunks.length >= 2)
  assert.equal(doc2.chunks.length, 1)
  for (const chunk of doc1.chunks) {
    assert.equal(chunk.document_id, 'doc-1')
    assert.equal(chunk.from_retrieval_set, true)
  }
  console.log('ok — agrupamento por documento/versão')

  // ── preservação da ordem do Retrieval ─────────────────────────────────────
  const retrievalOrder = retrievalSet.selected.map((h) => h.chunk_id)
  const presentationOrder = ctx.chunks.map((c) => c.chunk_id)
  assert.deepEqual(
    presentationOrder,
    retrievalOrder,
    'ordem de apresentação = ordem do Retrieval',
  )
  for (let i = 0; i < ctx.chunks.length; i++) {
    assert.equal(ctx.chunks[i].presentation_order, i)
    assert.equal(ctx.citations[i].presentation_order, i)
    assert.equal(ctx.items[i].chunk_id, retrievalSet.selected[i].chunk_id)
    assert.equal(
      ctx.chunks[i].structural_score,
      retrievalSet.selected[i].structural_score,
      'Assembly não recalcula scores',
    )
  }
  console.log('ok — ordem do Retrieval preservada; scores intactos')

  // ── empty RetrievalSet → empty context ────────────────────────────────────
  const emptySet: KlRetrievalSetView = {
    selected: [],
    scope,
    empty: true,
  }
  const emptyCtx = await assembly.assemble({
    need: 'vazio',
    scope,
    retrieval_set: emptySet,
  })
  assert.equal(emptyCtx.empty, true)
  assert.equal(emptyCtx.items.length, 0)
  assert.equal(emptyCtx.documents.length, 0)
  assert.equal(emptyCtx.citations.length, 0)
  console.log('ok — RetrievalSet vazio → Assembled Context vazio')

  // ── Search wired (PR-SR-07) — Locate via Retrieval ────────────────────────
  const searchEmpty = await runtime.search.locate({
    query: 'x',
    scope: { workspace_id: 'w', scope: null },
  })
  assert.equal(searchEmpty.empty, true)
  console.log('ok — SearchService wired via Retrieval')

  // ── Sem acesso direto a Search Index / Embedding / IA ─────────────────────
  const assemblySrc = stripComments(
    read('knowledge_layer/search/services/context-assembly.service.ts'),
  )
  assert.doesNotMatch(
    assemblySrc,
    /SearchIndexRepositoryPort|EmbeddingRepositoryPort|listActiveInScope|findById|insertPending|activateExclusive/,
    'Assembly não acessa Search Index / Embedding',
  )
  assert.doesNotMatch(
    assemblySrc,
    /\b(locate|select|openai|llm|prompt|bm25|cosine|pgvector|synthesize|summary)\b/i,
    'Assembly sem Locate/Select/IA/síntese',
  )
  assert.match(assemblySrc, /assemble/)
  assert.match(assemblySrc, /normalize/)
  assert.match(assemblySrc, /groupByDocument/)
  assert.match(assemblySrc, /orderChunks/)
  assert.match(assemblySrc, /buildContext/)
  assert.match(assemblySrc, /CanonicalReadPort/)

  const orgSrc = read(
    'knowledge_layer/search/internal/assembly-organization-provider.ts',
  )
  assert.match(orgSrc, /export type AssemblyOrganizationProvider/)
  assert.doesNotMatch(
    stripComments(orgSrc),
    /\b(openai|llm|embedding_vector|cosine|bm25|prompt)\b/i,
    'organization provider sem IA',
  )
  console.log('ok — sem Search Index / Embedding / IA; providers = contrato')

  // ── Dependências proibidas + Foundation intocada ──────────────────────────
  const searchFiles = [
    'knowledge_layer/search/services/context-assembly.service.ts',
    'knowledge_layer/search/internal/assembly-organization-provider.ts',
    'knowledge_layer/search/ports/assembly.port.ts',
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
  assert.doesNotMatch(foundationMeta, /context-assembly|search-runtime/)

  const publicBarrel = read('knowledge_layer/index.ts')
  assert.doesNotMatch(publicBarrel, /from\s+['"]\.\/search/)
  console.log('ok — deps permitidas; Foundation e barrel público preservados')

  // ── Pipelines / Retrieval intocados em responsabilidade ───────────────────
  assert.equal(
    stripComments(read('knowledge_layer/search/services/retrieval.service.ts'))
      .includes('createContextAssemblyService'),
    false,
  )
  assert.equal(
    stripComments(read('knowledge_layer/search/services/embedding.service.ts'))
      .includes('createContextAssemblyService'),
    false,
  )
  assert.equal(
    stripComments(read('knowledge_layer/search/services/index.service.ts'))
      .includes('createContextAssemblyService'),
    false,
  )
  console.log('ok — Retrieval / Embedding / Index não alterados em responsabilidade')

  console.log('ok — kl-search-assembly (PR-SR-06) — Context Assembly')
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
