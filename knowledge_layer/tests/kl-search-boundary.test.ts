/**
 * PR-SR-01 — Search Boundary & Module Skeleton (AT-SR-00).
 * PR-SR-02 — preserva boundary; persistência física coberta por AT-SR-01.
 * PR-SR-03 — Embedding lifecycle wired.
 * PR-SR-04 — Index lifecycle wired.
 * PR-SR-05 — Retrieval Engine wired.
 * PR-SR-06 — Context Assembly wired.
 * PR-SR-07 — SearchService wired; Knowledge Services extension.
 *
 * Valida isolamento do bounded context Search, barrels, ports desacoplados,
 * factories sem lógica e preservação da Foundation Runtime.
 *
 * Executar: npm run test:kl-search-boundary
 * Suite completa: npm run test:kl
 */
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

import {
  createSearchRuntime,
  KlSearchError,
  KL_SEARCH_CONTRACTS,
  KL_SEARCH_FACTORIES,
  KL_SEARCH_SERVICES,
  SEARCH_RUNTIME,
  SEARCH_RUNTIME_META,
} from '../search'

const root = join(process.cwd())

function read(rel: string) {
  return readFileSync(join(root, rel), 'utf8')
}

function stripComments(src: string) {
  return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')
}

function listTsFiles(dirRel: string): string[] {
  const abs = join(root, dirRel)
  if (!existsSync(abs)) return []
  const out: string[] = []

  function walk(dir: string) {
    for (const name of readdirSync(dir)) {
      if (
        name === 'node_modules' ||
        name === '.next' ||
        name === 'dist' ||
        name === 'coverage'
      ) {
        continue
      }
      const full = join(dir, name)
      const st = statSync(full)
      if (st.isDirectory()) {
        walk(full)
        continue
      }
      if (/\.(ts|tsx)$/.test(name)) {
        out.push(relative(root, full).replace(/\\/g, '/'))
      }
    }
  }

  walk(abs)
  return out
}

const SEARCH_DIRS = [
  'knowledge_layer/search/ports',
  'knowledge_layer/search/services',
  'knowledge_layer/search/factories',
  'knowledge_layer/search/internal',
  'knowledge_layer/search/types',
] as const

const FORBIDDEN_SEARCH_IMPORT =
  /from\s+['"](?:\.\.\/)+(?:core|processing|repositories)(?:\/[^'"]*)?['"]|from\s+['"]@\/knowledge_layer\/(?:core|processing|repositories)(?:\/[^'"]*)?['"]|from\s+['"]@\/learning_engine(?:\/[^'"]*)?['"]|from\s+['"](?:\.\.\/)*learning_engine(?:\/[^'"]*)?['"]/

const SQL_OR_DB =
  /from\s+['"]@\/lib\/supabase|createClient\(|\.from\(['"`]|(\b(select|insert|update|delete)\s+from\b)/i

const AGGREGATE_OR_REPO =
  /\b(KlVersionSnapshot|KlDocumentSnapshot|KlChunkSnapshot|KL_CORE_REPOSITORY|KL_PROCESSING_REPOSITORY|SourceRepository|DocumentRepository|VersionRepository|ChunkRepository|AssetRepository)\b/

async function run() {
  // ── Estrutura do bounded context ──────────────────────────────────────────
  assert.equal(existsSync(join(root, 'knowledge_layer/search/index.ts')), true)
  for (const dir of SEARCH_DIRS) {
    assert.equal(
      existsSync(join(root, dir)),
      true,
      `diretório Search ausente: ${dir}`,
    )
    assert.equal(
      existsSync(join(root, dir, 'index.ts')),
      true,
      `barrel ausente: ${dir}/index.ts`,
    )
  }
  console.log('ok — bounded context search/** skeleton presente')

  // ── Metadata do runtime ───────────────────────────────────────────────────
  assert.equal(SEARCH_RUNTIME_META.status, 'search-runtime-complete')
  assert.equal(SEARCH_RUNTIME_META.phase, 'PR-SR-09')
  assert.equal(SEARCH_RUNTIME_META.wired, true)
  assert.equal(SEARCH_RUNTIME_META.persistence, true)
  assert.equal(SEARCH_RUNTIME_META.embeddings, true)
  assert.equal(SEARCH_RUNTIME_META.indexing, true)
  assert.equal(SEARCH_RUNTIME_META.retrieval, true)
  assert.equal(SEARCH_RUNTIME_META.contextAssembly, true)
  assert.equal(SEARCH_RUNTIME_META.searchLocate, true)
  assert.equal(SEARCH_RUNTIME.status, 'search-runtime-complete')
  assert.equal(SEARCH_RUNTIME.foundation, 'foundation-runtime-complete')
  assert.equal(SEARCH_RUNTIME.pr, 'PR-SR-09')
  assert.equal(KL_SEARCH_SERVICES.wired, true)
  assert.equal(KL_SEARCH_SERVICES.searchRuntime, true)
  assert.equal(KL_SEARCH_SERVICES.embeddingRuntime, true)
  assert.equal(KL_SEARCH_SERVICES.indexRuntime, true)
  assert.equal(KL_SEARCH_SERVICES.retrievalRuntime, true)
  assert.equal(KL_SEARCH_SERVICES.contextAssemblyRuntime, true)
  assert.equal(KL_SEARCH_FACTORIES.composesOnly, true)
  assert.equal(KL_SEARCH_FACTORIES.phase, 'PR-SR-09')
  assert.equal(KL_SEARCH_CONTRACTS.exposesVectors, false)
  assert.equal(KL_SEARCH_CONTRACTS.exposesIndexRows, false)
  assert.equal(KL_SEARCH_CONTRACTS.exposesAsset, false)
  assert.equal(KL_SEARCH_CONTRACTS.phase, 'PR-SR-09')
  console.log('ok — metadata search-runtime-complete (PR-SR-09)')

  // ── Barrel do módulo Search ───────────────────────────────────────────────
  const barrel = read('knowledge_layer/search/index.ts')
  const barrelCode = stripComments(barrel)
  assert.match(barrel, /Applications NÃO importam|Boundary Freeze/i)
  assert.match(barrelCode, /SEARCH_RUNTIME/)
  assert.match(barrelCode, /createSearchRuntime/)
  assert.match(barrelCode, /SearchServicePort/)
  assert.match(barrelCode, /RetrievalServicePort/)
  assert.match(barrelCode, /ContextAssemblyServicePort/)
  assert.match(barrelCode, /EmbeddingServicePort/)
  assert.match(barrelCode, /IndexServicePort/)
  assert.doesNotMatch(barrel, /export\s+\*\s+from/)
  assert.doesNotMatch(barrelCode, AGGREGATE_OR_REPO)
  console.log('ok — barrel do módulo Search organizado')

  // ── Isolamento: Search ↛ core / processing / repositories / LE ───────────
  const searchFiles = listTsFiles('knowledge_layer/search')
  assert.ok(searchFiles.length >= 10, 'esperado código runtime em search/')
  for (const file of searchFiles) {
    const src = read(file)
    assert.doesNotMatch(
      src,
      FORBIDDEN_SEARCH_IMPORT,
      `Search isolado — import proibido em ${file}`,
    )
    assert.doesNotMatch(src, SQL_OR_DB, `Search sem SQL/DB: ${file}`)
    assert.doesNotMatch(
      src,
      /from\s+['"]@\/(?:app|modules|components|services\/knowledge)/,
      `Search ↛ Consumers/Contest: ${file}`,
    )
  }
  console.log(
    `ok — isolamento Search (${searchFiles.length} arquivos; sem core/processing/repos/LE)`,
  )

  // ── Ports desacoplados ────────────────────────────────────────────────────
  const portFiles = listTsFiles('knowledge_layer/search/ports')
  for (const file of portFiles) {
    const src = read(file)
    const code = stripComments(src)
    assert.doesNotMatch(
      src,
      /from\s+['"]\.\.\/(services|factories|internal|core|processing|repositories)/,
      `Ports sem Domain/Services/Repos: ${file}`,
    )
    assert.doesNotMatch(code, AGGREGATE_OR_REPO, `Ports sem aggregates/repos: ${file}`)
    assert.doesNotMatch(
      code,
      /\b(embedding_vector|pgvector|search_index_payload|storage_path|asset_path)\b/i,
      `Ports sem embeddings/índices físicos: ${file}`,
    )
  }
  const expectedPorts = [
    'knowledge_layer/search/ports/search.port.ts',
    'knowledge_layer/search/ports/retrieval.port.ts',
    'knowledge_layer/search/ports/assembly.port.ts',
    'knowledge_layer/search/ports/embedding.port.ts',
    'knowledge_layer/search/ports/index.port.ts',
  ]
  for (const rel of expectedPorts) {
    assert.equal(existsSync(join(root, rel)), true, `port ausente: ${rel}`)
  }
  console.log('ok — ports Search/Retrieval/Assembly/Embedding/Index desacoplados')

  // ── Services: Search+Embedding+Index+Retrieval+Assembly wired ─────────────
  const runtime = createSearchRuntime()
  const emptySearch = await runtime.search.locate({
    query: 'x',
    scope: { workspace_id: 'w', scope: null },
  })
  assert.equal(emptySearch.empty, true)
  assert.equal(emptySearch.hits.length, 0)
  // Retrieval Engine wired — select retorna RetrievalSet (pode ser empty)
  const emptyRetrieval = await runtime.retrieval.select({
    need: 'x',
    scope: { workspace_id: 'w', scope: null },
  })
  assert.equal(emptyRetrieval.empty, true)
  assert.equal(emptyRetrieval.selected.length, 0)
  // Context Assembly wired — organiza RetrievalSet (empty → empty context)
  const emptyContext = await runtime.assembly.assemble({
    need: 'x',
    scope: { workspace_id: 'w', scope: null },
    retrieval_set: emptyRetrieval,
  })
  assert.equal(emptyContext.empty, true)
  assert.equal(emptyContext.items.length, 0)
  assert.equal(emptyContext.citations.length, 0)

  // Embedding exige Freeze — sem Freeze → FREEZE_REQUIRED (não NOT_WIRED)
  await assert.rejects(
    () => runtime.embedding.ensureForChunk('c', 'v'),
    (err: unknown) =>
      err instanceof KlSearchError && err.code === 'FREEZE_REQUIRED',
    'Embedding pipeline exige Freeze',
  )
  runtime.embedding.onFreeze('v')
  const ref = await runtime.embedding.ensureForChunk('c', 'v')
  assert.equal(ref.status, 'active')
  assert.equal(ref.chunk_id, 'c')
  assert.equal(ref.version_id, 'v')
  assert.equal(typeof ref.embedding_id, 'string')

  // Index exige Embedding Active — sem active → EMBEDDING_ACTIVE_REQUIRED
  await assert.rejects(
    () =>
      runtime.index.ensureProjection({
        workspace_id: 'w',
        document_id: 'd',
        version_id: 'v-empty',
        chunk_id: 'c-empty',
      }),
    (err: unknown) =>
      err instanceof KlSearchError && err.code === 'EMBEDDING_ACTIVE_REQUIRED',
    'Index pipeline exige Embedding Active',
  )
  const indexRef = await runtime.index.ensureProjection({
    workspace_id: 'w',
    document_id: 'd',
    version_id: 'v',
    chunk_id: 'c',
  })
  assert.equal(indexRef.status, 'active')
  assert.equal(indexRef.chunk_id, 'c')
  assert.equal(indexRef.version_id, 'v')
  assert.equal(indexRef.embedding_id, ref.embedding_id)

  const serviceFiles = listTsFiles('knowledge_layer/search/services')
  for (const file of serviceFiles) {
    if (file.endsWith('errors.ts') || file.endsWith('index.ts')) continue
    const src = stripComments(read(file))
    assert.doesNotMatch(
      src,
      /\b(rank|cosine|bm25|ocr|openai|embed\(|createIndex)\b/i,
      `service sem algoritmo de busca: ${file}`,
    )
  }
  const searchSrc = stripComments(
    read('knowledge_layer/search/services/search.service.ts'),
  )
  assert.doesNotMatch(searchSrc, /notWired/, 'SearchService wired')
  assert.match(searchSrc, /locate/)
  assert.match(searchSrc, /resolveCanonicalRefs/)
  const retrievalSrc = stripComments(
    read('knowledge_layer/search/services/retrieval.service.ts'),
  )
  assert.doesNotMatch(retrievalSrc, /notWired/, 'RetrievalService wired')
  assert.match(retrievalSrc, /locate/)
  assert.match(retrievalSrc, /select/)
  assert.match(retrievalSrc, /resolveCanonicalRefs/)
  assert.match(retrievalSrc, /buildRetrievalSet/)
  const assemblySrc = stripComments(
    read('knowledge_layer/search/services/context-assembly.service.ts'),
  )
  assert.doesNotMatch(assemblySrc, /notWired/, 'ContextAssemblyService wired')
  assert.match(assemblySrc, /assemble/)
  assert.match(assemblySrc, /normalize/)
  assert.match(assemblySrc, /groupByDocument/)
  assert.match(assemblySrc, /orderChunks/)
  assert.match(assemblySrc, /buildContext/)
  console.log(
    'ok — Search+Embedding+Index+Retrieval+Assembly lifecycle wired',
  )

  // ── Factories sem lógica ──────────────────────────────────────────────────
  const factorySrc = read(
    'knowledge_layer/search/factories/create-search-runtime.ts',
  )
  assert.match(factorySrc, /composição|compõe|composes/i)
  assert.match(factorySrc, /createSearchRuntime/)
  assert.match(factorySrc, /from\s+['"]\.\.\/services/)
  assert.doesNotMatch(stripComments(factorySrc), SQL_OR_DB)
  assert.doesNotMatch(
    stripComments(factorySrc),
    /\b(locate|select|assemble|ensureForChunk|rebuildForVersion)\b/,
  )
  for (const file of serviceFiles) {
    assert.doesNotMatch(
      read(file),
      /from\s+['"]\.\.\/factories/,
      `ciclo Services → Factories: ${file}`,
    )
  }
  console.log('ok — factories composição-only; sem ciclo')

  // ── Foundation Runtime intocada ───────────────────────────────────────────
  const foundationMeta = read('knowledge_layer/services/runtime-meta.ts')
  assert.match(foundationMeta, /foundation-runtime-complete/)
  assert.doesNotMatch(foundationMeta, /search-runtime/)

  const publicBarrel = stripComments(read('knowledge_layer/index.ts'))
  assert.doesNotMatch(publicBarrel, /from\s+['"]\.\/search/)
  assert.doesNotMatch(
    publicBarrel,
    /\b(createSearchRuntime|SEARCH_RUNTIME)\b/,
  )
  assert.doesNotMatch(
    publicBarrel,
    /\b(EmbeddingServicePort|IndexServicePort|KlEmbeddingRef|KlSearchIndexRef)\b/,
  )
  assert.match(publicBarrel, /\bSearchServicePort\b/)
  assert.match(publicBarrel, /\bRetrievalServicePort\b/)
  assert.match(publicBarrel, /\bContextServicePort\b/)

  const knowledgePort = stripComments(
    read('knowledge_layer/ports/knowledge.port.ts'),
  )
  assert.match(knowledgePort, /\bsearch\b/)
  assert.match(knowledgePort, /\bretrieval\b/)
  assert.match(knowledgePort, /\bcontext\b/)
  assert.doesNotMatch(knowledgePort, /\bembedding\b/i)

  const migrationsDir = join(root, 'supabase/migrations')
  assert.equal(existsSync(migrationsDir), true, 'supabase/migrations ausente')
  const migrations = readdirSync(migrationsDir)
  assert.ok(
    migrations.some((name) => /search_persistence|kl_search/i.test(name)),
    'PR-SR-02 materializa migration kl_search (AT-SR-01)',
  )
  // Boundary Search permanece sem SQL; DDL vive só em migrations
  for (const file of searchFiles) {
    assert.doesNotMatch(
      read(file),
      /create\s+table\s+kl_search/i,
      `Search runtime sem DDL embutido: ${file}`,
    )
  }
  console.log(
    'ok — Foundation Runtime preservada; Search Runtime encapsulado; DDL só em migration',
  )

  console.log(
    'ok — kl-search-boundary (AT-SR-00) — boundary Search preservada sob PR-SR-09',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
