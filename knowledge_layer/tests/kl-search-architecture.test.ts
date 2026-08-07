/**
 * PR-SR-08 — Architecture Tests & Cleanup.
 * AT-SR-07 — Sprint Cleanup & Public Surface.
 *
 * Consolida invariantes da Sprint 2 sem alterar comportamento:
 * - superfície pública única (`@/knowledge_layer`)
 * - encapsulamento do Search Runtime
 * - dependency direction
 * - registry AT-SR-*
 * - sync de meta / barrels / docs
 *
 * Executar: npm run test:kl-search-architecture
 * Suite completa: npm run test:kl
 */
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

import {
  createKnowledgeServices,
  KL_PUBLIC_CONTRACTS,
  KNOWLEDGE_LAYER_RUNTIME,
} from '@/knowledge_layer'
import {
  KL_SEARCH_CONTRACTS,
  KL_SEARCH_FACTORIES,
  KL_SEARCH_INTERNAL,
  KL_SEARCH_SERVICES,
  KL_SEARCH_TYPES,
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
      if (/\.(ts|tsx|js|jsx|mjs|cjs)$/.test(name)) {
        out.push(relative(root, full).replace(/\\/g, '/'))
      }
    }
  }

  walk(abs)
  return out
}

const EXTERNAL_SCAN_ROOTS = [
  'app',
  'components',
  'hooks',
  'lib',
  'modules',
  'platform',
  'repositories',
  'services',
  'learning_engine',
  'types',
  'utils',
] as const

const FORBIDDEN_EXTERNAL_SEARCH =
  /from\s+['"]@\/knowledge_layer\/search(?:\/[^'"]*)?['"]|from\s+['"](?:\.\.\/)*knowledge_layer\/search(?:\/[^'"]*)?['"]/

const FORBIDDEN_PUBLIC_LEAK =
  /\b(createSearchRuntime|SEARCH_RUNTIME|SEARCH_RUNTIME_META|EmbeddingServicePort|IndexServicePort|KlEmbeddingRef|KlSearchIndexRef|KlScheduleEmbeddingInput|KlScheduleIndexInput|EmbeddingRepositoryPort|SearchIndexRepositoryPort|EmbeddingProvider|IndexProvider)\b/

const AT_SR_REGISTRY = [
  {
    id: 'AT-SR-00',
    script: 'test:kl-search-boundary',
    file: 'knowledge_layer/tests/kl-search-boundary.test.ts',
  },
  {
    id: 'AT-SR-01',
    script: 'test:kl-search-persistence',
    file: 'knowledge_layer/tests/kl-search-persistence.test.ts',
  },
  {
    id: 'AT-SR-02*',
    script: 'test:kl-search-embedding',
    file: 'knowledge_layer/tests/kl-search-embedding-lifecycle.test.ts',
  },
  {
    id: 'AT-SR-02*-index',
    script: 'test:kl-search-index',
    file: 'knowledge_layer/tests/kl-search-index-lifecycle.test.ts',
  },
  {
    id: 'AT-SR-03*',
    script: 'test:kl-search-retrieval',
    file: 'knowledge_layer/tests/kl-search-retrieval.test.ts',
  },
  {
    id: 'AT-SR-04* / AT-SR-05*',
    script: 'test:kl-search-assembly',
    file: 'knowledge_layer/tests/kl-search-assembly.test.ts',
  },
  {
    id: 'AT-SR-06*',
    script: 'test:kl-search-services',
    file: 'knowledge_layer/tests/kl-search-services-extension.test.ts',
  },
  {
    id: 'AT-SR-07',
    script: 'test:kl-search-architecture',
    file: 'knowledge_layer/tests/kl-search-architecture.test.ts',
  },
] as const

function listExternalTsFiles(): string[] {
  const files: string[] = []
  for (const dir of EXTERNAL_SCAN_ROOTS) {
    files.push(...listTsFiles(dir))
  }
  return files.filter((f) => !f.startsWith('knowledge_layer/'))
}

async function run() {
  // ═══════════════════════════════════════════════════════════════════════════
  // Identidade Search Runtime (preservada sob PR-SR-09)
  // ═══════════════════════════════════════════════════════════════════════════
  assert.equal(SEARCH_RUNTIME_META.phase, 'PR-SR-09')
  assert.equal(SEARCH_RUNTIME_META.status, 'search-runtime-complete')
  assert.equal(SEARCH_RUNTIME.pr, 'PR-SR-09')
  assert.equal(SEARCH_RUNTIME.foundation, 'foundation-runtime-complete')
  assert.equal(SEARCH_RUNTIME_META.publicDoor, 'knowledge-services')
  assert.equal(SEARCH_RUNTIME_META.consumersWired, false)
  assert.equal(SEARCH_RUNTIME_META.realEmbeddingProvider, false)
  assert.equal(SEARCH_RUNTIME_META.realIndexProvider, false)
  assert.equal(SEARCH_RUNTIME_META.semanticRetrieval, false)

  assert.equal(KL_SEARCH_SERVICES.phase, 'PR-SR-09')
  assert.equal(KL_SEARCH_FACTORIES.phase, 'PR-SR-09')
  assert.equal(KL_SEARCH_TYPES.phase, 'PR-SR-09')
  assert.equal(KL_SEARCH_INTERNAL.phase, 'PR-SR-09')
  assert.equal(KL_SEARCH_CONTRACTS.phase, 'PR-SR-09')
  assert.equal(KL_SEARCH_FACTORIES.composesOnly, true)

  assert.equal(KNOWLEDGE_LAYER_RUNTIME.phase, 'PR-KL-08')
  assert.equal(KNOWLEDGE_LAYER_RUNTIME.status, 'foundation-runtime-complete')
  assert.equal(KNOWLEDGE_LAYER_RUNTIME.searchExtension, 'PR-SR-09')
  assert.equal(KNOWLEDGE_LAYER_RUNTIME.publicDoor, 'knowledge-services')
  assert.equal(KL_PUBLIC_CONTRACTS.phase, 'PR-SR-09')
  assert.equal(KL_PUBLIC_CONTRACTS.exposesEmbedding, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesSearchIndex, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesVectors, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesAsset, false)
  console.log('ok — AT-SR-07: identidade PR-SR-09 / search-runtime-complete')

  // ═══════════════════════════════════════════════════════════════════════════
  // API pública — único ponto de acesso
  // ═══════════════════════════════════════════════════════════════════════════
  const barrel = read('knowledge_layer/index.ts')
  const barrelCode = stripComments(barrel)

  assert.match(barrel, /@\/knowledge_layer/)
  assert.match(barrelCode, /createKnowledgeServices/)
  assert.match(barrelCode, /SearchServicePort/)
  assert.match(barrelCode, /RetrievalServicePort/)
  assert.match(barrelCode, /ContextServicePort/)
  assert.doesNotMatch(barrel, /export\s+\*\s+from/)
  assert.doesNotMatch(
    barrel,
    /from\s+['"]\.\/(internal|core|processing|repositories|types|constants|utils|domain|persistence|search)/,
  )
  assert.doesNotMatch(barrelCode, FORBIDDEN_PUBLIC_LEAK)
  assert.doesNotMatch(
    barrelCode,
    /\b(EmbeddingServicePort|IndexServicePort|KlEmbeddingRef|KlSearchIndexRef)\b/,
  )

  const kl = createKnowledgeServices()
  const status = kl.getRuntimeStatus()
  assert.equal(status.publicDoor, 'knowledge-services')
  assert.equal(status.searchRuntime, true)
  assert.equal(status.retrievalRuntime, true)
  assert.equal(status.consumersWired, false)
  assert.equal(typeof kl.search.search, 'function')
  assert.equal(typeof kl.retrieval.retrieve, 'function')
  assert.equal(typeof kl.context.assembleContext, 'function')

  const scope = { workspace_id: 'ws-at-sr-07', scope: null as string | null }
  const searchResult = await kl.search.search({ query: 'cleanup', scope })
  assert.equal(searchResult.empty, true)
  console.log('ok — AT-SR-07: API pública única; sem leak de runtime interno')

  // ═══════════════════════════════════════════════════════════════════════════
  // Encapsulamento — externos ↛ knowledge_layer/search
  // ═══════════════════════════════════════════════════════════════════════════
  const externalFiles = listExternalTsFiles()
  for (const file of externalFiles) {
    const src = read(file)
    assert.doesNotMatch(
      src,
      FORBIDDEN_EXTERNAL_SEARCH,
      `AT-SR-07: ${file} não pode importar knowledge_layer/search`,
    )
  }
  console.log(
    `ok — AT-SR-07: encapsulamento (${externalFiles.length} arquivos externos)`,
  )

  // ═══════════════════════════════════════════════════════════════════════════
  // Dependency Direction
  // Consumers → Knowledge Services → Search Runtime → kl_search → kl_core
  // ═══════════════════════════════════════════════════════════════════════════
  const searchTs = listTsFiles('knowledge_layer/search').filter(
    (f) => !f.includes('/tests/'),
  )
  for (const file of searchTs) {
    const src = read(file)
    assert.doesNotMatch(
      src,
      /from\s+['"]\.\.\/(core|processing|repositories)(?:\/[^'"]*)?['"]/,
      `Search ↛ core/processing/repositories: ${file}`,
    )
    assert.doesNotMatch(
      src,
      /from\s+['"]@\/knowledge_layer\/(core|processing|repositories)(?:\/[^'"]*)?['"]/,
      `Search ↛ core/processing/repositories (alias): ${file}`,
    )
    assert.doesNotMatch(
      src,
      /from\s+['"]@\/learning_engine/,
      `Search ↛ LE: ${file}`,
    )
  }

  const publicServiceFiles = listTsFiles('knowledge_layer/services')
  for (const file of publicServiceFiles) {
    const src = read(file)
    assert.doesNotMatch(
      src,
      /from\s+['"]\.\.\/repositories/,
      `Services ↛ Repositories: ${file}`,
    )
    assert.doesNotMatch(src, /from\s+['"]@\/learning_engine/, `Services ↛ LE: ${file}`)
  }

  const factorySrc = read(
    'knowledge_layer/factories/create-knowledge-services.ts',
  )
  assert.match(factorySrc, /createSearchRuntime/)
  assert.match(factorySrc, /createSearchService|createRetrievalService|createContextService/)
  assert.doesNotMatch(
    stripComments(factorySrc),
    /from\s+['"]\.\.\/(core|processing|repositories)/,
  )

  const catalog = read('knowledge_layer/repositories/physical-catalog.ts')
  assert.match(catalog, /kl_search/)
  assert.match(catalog, /kl_core/)
  console.log(
    'ok — AT-SR-07: Dependency Direction Consumers → KS → Search → kl_search → kl_core',
  )

  // ═══════════════════════════════════════════════════════════════════════════
  // Cleanup — sem débito TODO/FIXME de Sprint 2 no runtime Search
  // ═══════════════════════════════════════════════════════════════════════════
  const sprintTodo =
    /TODO.*(?:PR-SR|KL-IMPLEMENTATION-02|Sprint\s*2)|FIXME.*(?:PR-SR|KL-IMPLEMENTATION-02|Sprint\s*2)|(?:PR-SR|KL-IMPLEMENTATION-02).*TODO|(?:PR-SR|KL-IMPLEMENTATION-02).*FIXME/i

  for (const file of searchTs) {
    const src = read(file)
    assert.doesNotMatch(src, sprintTodo, `débito de sprint em ${file}`)
    assert.doesNotMatch(
      stripComments(src),
      /\b(shim|hack|workaround|legacyExport)\b/i,
      `cleanup: ${file}`,
    )
  }

  const publicPortsCode = stripComments(
    read('knowledge_layer/ports/public-types.ts'),
  )
  assert.doesNotMatch(
    publicPortsCode,
    /\b(KlEmbeddingRef|KlSearchIndexRef|embedding_vector)\b/,
  )
  assert.match(publicPortsCode, /exposesVectors:\s*false/)
  assert.match(publicPortsCode, /exposesEmbedding:\s*false/)
  assert.match(publicPortsCode, /exposesSearchIndex:\s*false/)
  console.log('ok — AT-SR-07: cleanup Search Runtime sem débito de sprint')

  // ═══════════════════════════════════════════════════════════════════════════
  // Registry AT-SR-* + scripts
  // ═══════════════════════════════════════════════════════════════════════════
  const packageJson = read('package.json')
  const suite = read('knowledge_layer/tests/kl-suite.ts')

  assert.match(packageJson, /"test:kl-search-architecture"/)
  assert.match(packageJson, /"test:kl"/)
  assert.match(suite, /AT-SR-07/)
  assert.match(suite, /kl-search-architecture\.test\.ts/)

  for (const at of AT_SR_REGISTRY) {
    assert.equal(
      existsSync(join(root, at.file)),
      true,
      `${at.id} arquivo ausente: ${at.file}`,
    )
    assert.match(
      packageJson,
      new RegExp(`"${at.script}"`),
      `${at.id} script ausente: ${at.script}`,
    )
    assert.match(suite, new RegExp(at.file.replace(/\./g, '\\.')))
  }
  console.log('ok — AT-SR-07: registry AT-SR-00…07 completo')

  // ═══════════════════════════════════════════════════════════════════════════
  // Docs Sprint 2 presentes (fechamento formal em AT-SR-10 / PR-SR-09)
  // ═══════════════════════════════════════════════════════════════════════════
  const docs = [
    'implementation/kl_sprint_2/PR_SR_08_ARCHITECTURE_TESTS_CLEANUP.md',
    'implementation/kl_sprint_2/PR_SR_09_FINAL_CLEANUP.md',
    'implementation/kl_sprint_2/SPRINT_2_ACCEPTANCE.md',
    'implementation/kl_sprint_2/SPRINT_2_CONFORMITY_MATRIX.md',
    'implementation/kl_sprint_2/AV_SR_02_PREPARATION.md',
  ] as const

  for (const doc of docs) {
    assert.equal(existsSync(join(root, doc)), true, `doc ausente: ${doc}`)
  }

  const pr08 = read(
    'implementation/kl_sprint_2/PR_SR_08_ARCHITECTURE_TESTS_CLEANUP.md',
  )
  assert.match(pr08, /Status.*Implementado|Concluído/i)
  assert.match(pr08, /AT-SR-07/)
  assert.match(pr08, /PR-SR-09/)

  const acceptance = read('implementation/kl_sprint_2/SPRINT_2_ACCEPTANCE.md')
  assert.match(acceptance, /PR-SR-09/)
  assert.match(acceptance, /AT-SR-07/)
  assert.match(acceptance, /search-runtime-complete/)

  const matrix = read(
    'implementation/kl_sprint_2/SPRINT_2_CONFORMITY_MATRIX.md',
  )
  assert.match(matrix, /PR-SR-09/)
  assert.match(matrix, /AV-SR-01/)

  const avPrep = read('implementation/kl_sprint_2/AV_SR_02_PREPARATION.md')
  assert.match(avPrep, /PR-SR-09/)
  assert.match(avPrep, /AV-SR-02/)

  const readme = read('knowledge_layer/README.md')
  assert.match(readme, /PR-SR-09/)
  assert.match(readme, /search-runtime-complete|AT-SR-10/)

  const epic = read(
    'implementation/kl_sprint_2/KL_IMPLEMENTATION_02_EPIC_PLAN.md',
  )
  assert.match(epic, /PR-SR-09/)
  assert.match(epic, /SPRINT_2_ACCEPTANCE/)

  console.log('ok — AT-SR-07: docs Sprint 2 presentes')

  console.log(
    'ok — kl-search-architecture (AT-SR-07) — Sprint Cleanup & Public Surface',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
