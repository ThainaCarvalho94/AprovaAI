/**
 * PR-SR-07 — Knowledge Services Extension.
 *
 * Garante:
 * - Search Runtime inacessível externamente (só via `@/knowledge_layer`)
 * - Knowledge Services = única porta pública
 * - nenhum tipo interno vazou (Embedding/Index/repos/providers)
 * - barrel público permanece único
 * - dependências continuam unidirecionais
 *
 * Executar: npm run test:kl-search-services
 * Suite completa: npm run test:kl
 */
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

import {
  createKnowledgeServices,
  KL_PUBLIC_CONTRACTS,
  KNOWLEDGE_LAYER_RUNTIME,
  type KlAssembledContextView,
  type KlRetrievalSetView,
  type KlSearchResultView,
} from '@/knowledge_layer'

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

const FORBIDDEN_PUBLIC_LEAK =
  /\b(KlEmbeddingRef|KlSearchIndexRef|KlScheduleEmbeddingInput|KlScheduleIndexInput|EmbeddingServicePort|IndexServicePort|createSearchRuntime|SEARCH_RUNTIME|EmbeddingRepositoryPort|SearchIndexRepositoryPort|EmbeddingProvider|IndexProvider|CanonicalReadPort)\b/

const FORBIDDEN_EXTERNAL_SEARCH =
  /from\s+['"]@\/knowledge_layer\/search(?:\/[^'"]*)?['"]|from\s+['"](?:\.\.\/)*knowledge_layer\/search(?:\/[^'"]*)?['"]/

async function run() {
  // ── Estrutura de extensão pública ─────────────────────────────────────────
  for (const rel of [
    'knowledge_layer/ports/search.port.ts',
    'knowledge_layer/ports/retrieval.port.ts',
    'knowledge_layer/ports/context.port.ts',
    'knowledge_layer/services/search.service.ts',
    'knowledge_layer/services/retrieval.service.ts',
    'knowledge_layer/services/context.service.ts',
  ]) {
    assert.equal(existsSync(join(root, rel)), true, `ausente: ${rel}`)
  }
  console.log('ok — ports/services públicos Search/Retrieval/Context presentes')

  // ── Factory pública compõe Search Runtime ─────────────────────────────────
  const kl = createKnowledgeServices()
  const status = kl.getRuntimeStatus()
  assert.equal(status.publicDoor, 'knowledge-services')
  assert.equal(status.searchRuntime, true)
  assert.equal(status.retrievalRuntime, true)
  assert.equal(status.consumersWired, false)
  assert.equal(status.assetOnSurface, false)
  assert.equal(status.phase, 'PR-KL-08')
  assert.equal(status.status, 'foundation-runtime-complete')
  assert.equal(typeof kl.search.search, 'function')
  assert.equal(typeof kl.retrieval.retrieve, 'function')
  assert.equal(typeof kl.context.assembleContext, 'function')
  assert.equal(KNOWLEDGE_LAYER_RUNTIME.searchExtension, 'PR-SR-09')
  assert.equal(KNOWLEDGE_LAYER_RUNTIME.searchRuntime, true)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesEmbedding, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesSearchIndex, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesVectors, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesAsset, false)
  console.log('ok — createKnowledgeServices expõe search/retrieve/assembleContext')

  // ── Wiring funcional (sem lógica nova) ────────────────────────────────────
  const scope = { workspace_id: 'ws-ext', scope: null as string | null }
  const searchResult: KlSearchResultView = await kl.search.search({
    query: 'edital',
    scope,
  })
  assert.equal(searchResult.empty, true)
  assert.equal(searchResult.hits.length, 0)
  assert.equal(searchResult.scope.workspace_id, 'ws-ext')

  const retrievalSet: KlRetrievalSetView = await kl.retrieval.retrieve({
    need: 'edital',
    scope,
  })
  assert.equal(retrievalSet.empty, true)
  assert.equal(retrievalSet.selected.length, 0)

  const assembled: KlAssembledContextView = await kl.context.assembleContext({
    need: 'edital',
    scope,
    retrieval_set: retrievalSet,
  })
  assert.equal(assembled.empty, true)
  assert.equal(assembled.items.length, 0)
  assert.equal(assembled.citations.length, 0)
  console.log('ok — search/retrieve/assembleContext wired (empty path)')

  // ── Barrel público único; sem vazamento interno ───────────────────────────
  const barrel = read('knowledge_layer/index.ts')
  const barrelCode = stripComments(barrel)
  assert.match(barrelCode, /SearchServicePort/)
  assert.match(barrelCode, /RetrievalServicePort/)
  assert.match(barrelCode, /ContextServicePort/)
  assert.match(barrelCode, /KlSearchResultView/)
  assert.match(barrelCode, /KlRetrievalSetView/)
  assert.match(barrelCode, /KlAssembledContextView/)
  assert.match(barrelCode, /createSearchService/)
  assert.match(barrelCode, /createRetrievalService/)
  assert.match(barrelCode, /createContextService/)
  assert.doesNotMatch(barrelCode, /from\s+['"]\.\/search/)
  assert.doesNotMatch(barrelCode, /createSearchRuntime/)
  assert.doesNotMatch(barrelCode, /SEARCH_RUNTIME\b/)
  assert.doesNotMatch(barrelCode, FORBIDDEN_PUBLIC_LEAK)
  assert.doesNotMatch(barrelCode, /\b(EmbeddingServicePort|IndexServicePort)\b/)
  assert.doesNotMatch(barrel, /export\s+\*\s+from/)
  console.log('ok — barrel único; DTOs limpos; Embedding/Index ausentes')

  // ── KnowledgeServicePort contém sub-portas Search ─────────────────────────
  const knowledgePort = stripComments(
    read('knowledge_layer/ports/knowledge.port.ts'),
  )
  assert.match(knowledgePort, /\bsearch\b/)
  assert.match(knowledgePort, /\bretrieval\b/)
  assert.match(knowledgePort, /\bcontext\b/)
  assert.doesNotMatch(knowledgePort, /\bembedding\b/i)
  assert.doesNotMatch(knowledgePort, /\bindex\b/i)
  console.log('ok — KnowledgeServicePort += search | retrieval | context')

  // ── Ports públicos thin (só verbos de superfície) ─────────────────────────
  const searchPort = stripComments(read('knowledge_layer/ports/search.port.ts'))
  const retrievalPort = stripComments(
    read('knowledge_layer/ports/retrieval.port.ts'),
  )
  const contextPort = stripComments(
    read('knowledge_layer/ports/context.port.ts'),
  )
  assert.match(searchPort, /\bsearch\(/)
  assert.doesNotMatch(searchPort, /\blocate\b/)
  assert.match(retrievalPort, /\bretrieve\(/)
  assert.doesNotMatch(retrievalPort, /\bselect\b|\blocate\b/)
  assert.match(contextPort, /\bassembleContext\(/)
  assert.doesNotMatch(contextPort, /\bnormalize\b|\bgroupByDocument\b/)
  console.log('ok — ports públicos thin (search/retrieve/assembleContext)')

  // ── Externos não importam search/* ────────────────────────────────────────
  const externalDirs = ['app', 'modules', 'components', 'services', 'learning_engine']
  for (const dir of externalDirs) {
    for (const file of listTsFiles(dir)) {
      const src = read(file)
      assert.doesNotMatch(
        src,
        FORBIDDEN_EXTERNAL_SEARCH,
        `Search Runtime inacessível externamente: ${file}`,
      )
      assert.doesNotMatch(
        src,
        /from\s+['"]@\/knowledge_layer\/(services|ports|factories|search)/,
        `porta profunda proibida: ${file}`,
      )
    }
  }
  console.log('ok — Search Runtime inacessível fora de knowledge_layer/**')

  // ── Dependência unidirecional: KS → Search → (não LE / não core) ──────────
  const factorySrc = stripComments(
    read('knowledge_layer/factories/create-knowledge-services.ts'),
  )
  assert.match(factorySrc, /createSearchRuntime/)
  assert.match(factorySrc, /createSearchService/)
  assert.match(factorySrc, /createRetrievalService/)
  assert.match(factorySrc, /createContextService/)
  assert.doesNotMatch(factorySrc, /from\s+['"]@\/learning_engine/)
  assert.doesNotMatch(
    factorySrc,
    /from\s+['"]\.\.\/(core|processing|repositories)/,
  )

  for (const file of [
    'knowledge_layer/services/search.service.ts',
    'knowledge_layer/services/retrieval.service.ts',
    'knowledge_layer/services/context.service.ts',
  ]) {
    const src = stripComments(read(file))
    assert.match(src, /from\s+['"]\.\.\/search\//)
    assert.doesNotMatch(src, /from\s+['"]\.\.\/(core|processing|repositories)/)
    assert.doesNotMatch(src, /from\s+['"]@\/learning_engine/)
    assert.doesNotMatch(src, FORBIDDEN_PUBLIC_LEAK)
  }

  const searchFiles = listTsFiles('knowledge_layer/search')
  for (const file of searchFiles) {
    const src = read(file)
    assert.doesNotMatch(
      src,
      /from\s+['"]@\/learning_engine/,
      `Search ↛ LE: ${file}`,
    )
    assert.doesNotMatch(
      src,
      /from\s+['"]@\/knowledge_layer(?:\/(?:services|ports|factories)(?:\/[^'"]*)?)?['"]/,
      `Search ↛ porta pública KS: ${file}`,
    )
    assert.doesNotMatch(
      src,
      /from\s+['"]\.\.\/\.\.\/(services|ports|factories)(?:\/[^'"]*)?['"]/,
      `Search ↛ Knowledge Services públicos: ${file}`,
    )
  }
  console.log('ok — dependências unidirecionais Consumers → KS → Search')

  // ── Foundation Runtime intocada ───────────────────────────────────────────
  const foundationMeta = read('knowledge_layer/services/runtime-meta.ts')
  assert.match(foundationMeta, /foundation-runtime-complete/)
  assert.match(foundationMeta, /PR-KL-08/)
  assert.doesNotMatch(stripComments(foundationMeta), /search-runtime/)
  console.log('ok — Foundation Runtime preservada')

  console.log('ok — kl-search-services-extension (PR-SR-07) — preservado sob PR-SR-09')
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
