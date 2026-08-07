/**
 * PR-INT-10 — Architecture Tests & Consolidation.
 * AT-INT-09 — Sprint Cleanup & Public Surface (Intelligence).
 *
 * Consolida invariantes da Sprint 3 sem alterar comportamento:
 * - encapsulamento completo do Intelligence Runtime
 * - barrel único (`@/knowledge_layer`)
 * - ausência de imports proibidos
 * - Foundation / Search / Intelligence preservados
 * - dependency direction
 * - registry AT-INT-00…10
 * - sync de meta / barrels / docs (fechamento formal em AT-INT-10)
 *
 * Identidade preservada sob PR-INT-11 / intelligence-runtime-complete.
 *
 * Executar: npm run test:kl-intelligence-architecture
 * Suite Intelligence: npm run test:kl-intelligence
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
  INTELLIGENCE_RUNTIME,
  INTELLIGENCE_RUNTIME_META,
  KL_INTELLIGENCE_CONTRACTS,
  KL_INTELLIGENCE_FACTORIES,
  KL_INTELLIGENCE_INTERNAL,
  KL_INTELLIGENCE_SERVICES,
  KL_INTELLIGENCE_TYPES,
  KNOWLEDGE_INTELLIGENCE_RUNTIME,
} from '../intelligence'
import { SEARCH_RUNTIME_META } from '../search'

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

const FORBIDDEN_EXTERNAL_INTELLIGENCE =
  /from\s+['"]@\/knowledge_layer\/intelligence(?:\/[^'"]*)?['"]|from\s+['"](?:\.\.\/)*knowledge_layer\/intelligence(?:\/[^'"]*)?['"]/

const FORBIDDEN_PUBLIC_LEAK =
  /\b(createIntelligenceRuntime|KNOWLEDGE_INTELLIGENCE_RUNTIME|INTELLIGENCE_RUNTIME|INTELLIGENCE_RUNTIME_META|OrganizationalKnowledgeServicePort|AssembledContextPort|SignalsServicePort|InterpretationStrategyProvider|RecommendationStrategyProvider|DerivedStrategyProvider|KlOrganizationalRepositoryPort|DerivedRepositoryPort|createSearchRuntime|SEARCH_RUNTIME|EmbeddingServicePort|IndexServicePort)\b/

const AT_INT_REGISTRY = [
  {
    id: 'AT-INT-00',
    script: 'test:kl-intelligence-boundary',
    file: 'knowledge_layer/tests/kl-intelligence-boundary.test.ts',
  },
  {
    id: 'AT-INT-01',
    script: 'test:kl-intelligence-persistence',
    file: 'knowledge_layer/tests/kl-intelligence-persistence.test.ts',
  },
  {
    id: 'AT-INT-02',
    script: 'test:kl-intelligence-org',
    file: 'knowledge_layer/tests/kl-intelligence-org-lifecycle.test.ts',
  },
  {
    id: 'AT-INT-03',
    script: 'test:kl-intelligence-interpretation',
    file: 'knowledge_layer/tests/kl-intelligence-interpretation.test.ts',
  },
  {
    id: 'AT-INT-04',
    script: 'test:kl-intelligence-signals',
    file: 'knowledge_layer/tests/kl-intelligence-signals.test.ts',
  },
  {
    id: 'AT-INT-05',
    script: 'test:kl-intelligence-signals-b',
    file: 'knowledge_layer/tests/kl-intelligence-signals-b.test.ts',
  },
  {
    id: 'AT-INT-06',
    script: 'test:kl-intelligence-recommendation',
    file: 'knowledge_layer/tests/kl-intelligence-recommendation.test.ts',
  },
  {
    id: 'AT-INT-07',
    script: 'test:kl-intelligence-derived',
    file: 'knowledge_layer/tests/kl-intelligence-derived.test.ts',
  },
  {
    id: 'AT-INT-08',
    script: 'test:kl-intelligence-services',
    file: 'knowledge_layer/tests/kl-intelligence-services-extension.test.ts',
  },
  {
    id: 'AT-INT-09',
    script: 'test:kl-intelligence-architecture',
    file: 'knowledge_layer/tests/kl-intelligence-architecture.test.ts',
  },
  {
    id: 'AT-INT-10',
    script: 'test:kl-intelligence-docs',
    file: 'knowledge_layer/tests/kl-intelligence-docs-sync.test.ts',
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
  // Identidade Intelligence Runtime (preservada sob PR-INT-11)
  // ═══════════════════════════════════════════════════════════════════════════
  assert.equal(INTELLIGENCE_RUNTIME_META.phase, 'PR-INT-11')
  assert.equal(INTELLIGENCE_RUNTIME_META.status, 'intelligence-runtime-complete')
  assert.equal(INTELLIGENCE_RUNTIME.pr, 'PR-INT-11')
  assert.equal(KNOWLEDGE_INTELLIGENCE_RUNTIME.pr, 'PR-INT-11')
  assert.equal(
    KNOWLEDGE_INTELLIGENCE_RUNTIME.foundation,
    'foundation-runtime-complete',
  )
  assert.equal(
    KNOWLEDGE_INTELLIGENCE_RUNTIME.search,
    'search-runtime-complete',
  )
  assert.equal(INTELLIGENCE_RUNTIME_META.publicDoor, 'knowledge-services')
  assert.equal(INTELLIGENCE_RUNTIME_META.wired, true)
  assert.equal(INTELLIGENCE_RUNTIME_META.consumersWired, false)
  assert.equal(INTELLIGENCE_RUNTIME_META.persistence, true)
  assert.equal(INTELLIGENCE_RUNTIME_META.organizational, true)
  assert.equal(INTELLIGENCE_RUNTIME_META.interpretation, true)
  assert.equal(INTELLIGENCE_RUNTIME_META.signalFamilies, true)
  assert.equal(INTELLIGENCE_RUNTIME_META.signalFamiliesB, true)
  assert.equal(INTELLIGENCE_RUNTIME_META.recommendation, true)
  assert.equal(INTELLIGENCE_RUNTIME_META.derivedLifecycle, true)
  assert.equal(INTELLIGENCE_RUNTIME_META.ai, false)
  assert.equal(INTELLIGENCE_RUNTIME_META.learningEngine, false)
  assert.equal(INTELLIGENCE_RUNTIME_META.mentorAi, false)

  assert.equal(KL_INTELLIGENCE_SERVICES.phase, 'PR-INT-11')
  assert.equal(KL_INTELLIGENCE_SERVICES.wired, true)
  assert.equal(KL_INTELLIGENCE_FACTORIES.phase, 'PR-INT-11')
  assert.equal(KL_INTELLIGENCE_FACTORIES.composesOnly, true)
  assert.equal(KL_INTELLIGENCE_TYPES.phase, 'PR-INT-11')
  assert.equal(KL_INTELLIGENCE_INTERNAL.phase, 'PR-INT-11')
  assert.equal(KL_INTELLIGENCE_CONTRACTS.phase, 'PR-INT-11')
  assert.equal(KL_INTELLIGENCE_CONTRACTS.exposesAsset, false)
  assert.equal(KL_INTELLIGENCE_CONTRACTS.exposesVectors, false)
  assert.equal(KL_INTELLIGENCE_CONTRACTS.exposesLearningEngine, false)

  assert.equal(KNOWLEDGE_LAYER_RUNTIME.phase, 'PR-KL-08')
  assert.equal(KNOWLEDGE_LAYER_RUNTIME.status, 'foundation-runtime-complete')
  assert.equal(KNOWLEDGE_LAYER_RUNTIME.searchExtension, 'PR-SR-09')
  assert.equal(KNOWLEDGE_LAYER_RUNTIME.intelligenceExtension, 'PR-INT-09')
  assert.equal(KNOWLEDGE_LAYER_RUNTIME.publicDoor, 'knowledge-services')
  assert.equal(SEARCH_RUNTIME_META.status, 'search-runtime-complete')
  assert.equal(KL_PUBLIC_CONTRACTS.intelligenceRuntime, true)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesIntelligenceRuntimeFactory, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesEmbedding, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesSearchIndex, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesVectors, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesAsset, false)
  console.log(
    'ok — AT-INT-09: identidade PR-INT-11 / intelligence-runtime-complete',
  )

  // ═══════════════════════════════════════════════════════════════════════════
  // API pública — único ponto de acesso
  // ═══════════════════════════════════════════════════════════════════════════
  const barrel = read('knowledge_layer/index.ts')
  const barrelCode = stripComments(barrel)

  assert.match(barrel, /@\/knowledge_layer/)
  assert.match(barrelCode, /createKnowledgeServices/)
  assert.match(barrelCode, /IntelligenceServicePort/)
  assert.match(barrelCode, /RecommendationServicePort/)
  assert.match(barrelCode, /DerivedIntelligenceServicePort/)
  assert.match(barrelCode, /KlInterpretationView/)
  assert.match(barrelCode, /KlRecommendationView/)
  assert.match(barrelCode, /KlSummaryView/)
  assert.match(barrelCode, /KlGraphView/)
  assert.doesNotMatch(barrel, /export\s+\*\s+from/)
  assert.doesNotMatch(
    barrel,
    /from\s+['"]\.\/(internal|core|processing|repositories|types|constants|utils|domain|persistence|search|intelligence)/,
  )
  assert.doesNotMatch(barrelCode, FORBIDDEN_PUBLIC_LEAK)
  assert.doesNotMatch(barrelCode, /createIntelligenceRuntime/)
  assert.doesNotMatch(barrelCode, /KNOWLEDGE_INTELLIGENCE_RUNTIME\b/)
  assert.doesNotMatch(barrelCode, /INTELLIGENCE_RUNTIME\b/)

  const kl = createKnowledgeServices()
  const status = kl.getRuntimeStatus()
  assert.equal(status.publicDoor, 'knowledge-services')
  assert.equal(status.searchRuntime, true)
  assert.equal(status.retrievalRuntime, true)
  assert.equal(status.intelligenceRuntime, true)
  assert.equal(status.recommendationRuntime, true)
  assert.equal(status.derivedRuntime, true)
  assert.equal(status.consumersWired, false)
  assert.equal(status.assetOnSurface, false)
  assert.equal(typeof kl.intelligence.interpret, 'function')
  assert.equal(typeof kl.recommendation.recommend, 'function')
  assert.equal(typeof kl.derived.summary, 'function')
  assert.equal(typeof kl.derived.graph, 'function')
  assert.equal(typeof kl.search.search, 'function')

  const scope = { workspace_id: 'ws-at-int-09', scope: null as string | null }
  const interpretation = await kl.intelligence.interpret({
    intent: 'empty',
    scope,
  })
  assert.equal(interpretation.empty, true)
  console.log('ok — AT-INT-09: API pública única; sem leak de runtime interno')

  // ═══════════════════════════════════════════════════════════════════════════
  // Encapsulamento — externos ↛ knowledge_layer/intelligence
  // ═══════════════════════════════════════════════════════════════════════════
  const externalFiles = listExternalTsFiles()
  for (const file of externalFiles) {
    const src = read(file)
    assert.doesNotMatch(
      src,
      FORBIDDEN_EXTERNAL_INTELLIGENCE,
      `AT-INT-09: ${file} não pode importar knowledge_layer/intelligence`,
    )
  }
  console.log(
    `ok — AT-INT-09: encapsulamento (${externalFiles.length} arquivos externos)`,
  )

  // ═══════════════════════════════════════════════════════════════════════════
  // Dependency Direction
  // Consumers → Knowledge Services → Intelligence → Search → Foundation
  // ═══════════════════════════════════════════════════════════════════════════
  const intelligenceTs = listTsFiles('knowledge_layer/intelligence').filter(
    (f) => !f.includes('/tests/'),
  )
  for (const file of intelligenceTs) {
    const src = read(file)
    assert.doesNotMatch(
      src,
      /from\s+['"]\.\.\/(core|processing|repositories)(?:\/[^'"]*)?['"]/,
      `Intelligence ↛ core/processing/repositories: ${file}`,
    )
    assert.doesNotMatch(
      src,
      /from\s+['"]@\/knowledge_layer\/(core|processing|repositories)(?:\/[^'"]*)?['"]/,
      `Intelligence ↛ core/processing/repositories (alias): ${file}`,
    )
    assert.doesNotMatch(
      src,
      /from\s+['"]\.\.\/search(?:\/[^'"]*)?['"]/,
      `Intelligence ↛ search direto: ${file}`,
    )
    assert.doesNotMatch(
      src,
      /from\s+['"]@\/knowledge_layer\/search(?:\/[^'"]*)?['"]/,
      `Intelligence ↛ search (alias): ${file}`,
    )
    assert.doesNotMatch(
      src,
      /from\s+['"]@\/learning_engine/,
      `Intelligence ↛ LE: ${file}`,
    )
  }

  const searchTs = listTsFiles('knowledge_layer/search').filter(
    (f) => !f.includes('/tests/'),
  )
  for (const file of searchTs) {
    const src = read(file)
    assert.doesNotMatch(
      src,
      /from\s+['"]\.\.\/intelligence(?:\/[^'"]*)?['"]/,
      `Search ↛ Intelligence: ${file}`,
    )
    assert.doesNotMatch(
      src,
      /from\s+['"]@\/knowledge_layer\/intelligence(?:\/[^'"]*)?['"]/,
      `Search ↛ Intelligence (alias): ${file}`,
    )
  }

  const foundationCore = listTsFiles('knowledge_layer/core')
  for (const file of foundationCore) {
    const src = read(file)
    assert.doesNotMatch(
      src,
      /from\s+['"].*intelligence/,
      `Foundation ↛ Intelligence: ${file}`,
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
    assert.doesNotMatch(
      src,
      /from\s+['"]@\/learning_engine/,
      `Services ↛ LE: ${file}`,
    )
  }

  const factorySrc = read(
    'knowledge_layer/factories/create-knowledge-services.ts',
  )
  assert.match(factorySrc, /createIntelligenceRuntime/)
  assert.match(
    factorySrc,
    /createIntelligenceService|createRecommendationService|createDerivedIntelligenceService/,
  )
  assert.doesNotMatch(
    stripComments(factorySrc),
    /from\s+['"]\.\.\/(core|processing|repositories)/,
  )

  const catalog = read('knowledge_layer/repositories/physical-catalog.ts')
  assert.match(catalog, /kl_intelligence/)
  assert.match(catalog, /kl_search/)
  assert.match(catalog, /kl_core/)
  console.log(
    'ok — AT-INT-09: Dependency Direction Consumers → KS → Intelligence → Search → Foundation',
  )

  // ═══════════════════════════════════════════════════════════════════════════
  // Cleanup — sem débito TODO/FIXME de Sprint 3 no runtime Intelligence
  // ═══════════════════════════════════════════════════════════════════════════
  const sprintTodo =
    /TODO.*(?:PR-INT|KL-IMPLEMENTATION-03|Sprint\s*3)|FIXME.*(?:PR-INT|KL-IMPLEMENTATION-03|Sprint\s*3)|(?:PR-INT|KL-IMPLEMENTATION-03).*TODO|(?:PR-INT|KL-IMPLEMENTATION-03).*FIXME/i

  for (const file of intelligenceTs) {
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
    /\b(KlEmbeddingRef|KlSearchIndexRef|embedding_vector|createIntelligenceRuntime)\b/,
  )
  assert.match(publicPortsCode, /exposesVectors:\s*false/)
  assert.match(publicPortsCode, /exposesIntelligenceRuntimeFactory:\s*false/)
  console.log('ok — AT-INT-09: cleanup Intelligence Runtime sem débito de sprint')

  // ═══════════════════════════════════════════════════════════════════════════
  // Registry AT-INT-* + scripts
  // ═══════════════════════════════════════════════════════════════════════════
  const packageJson = read('package.json')
  const suite = read('knowledge_layer/tests/kl-suite.ts')
  const intSuite = read('knowledge_layer/tests/kl-intelligence-suite.ts')

  assert.match(packageJson, /"test:kl-intelligence-architecture"/)
  assert.match(packageJson, /"test:kl-intelligence"/)
  assert.match(packageJson, /"test:kl"/)
  assert.match(suite, /AT-INT-09/)
  assert.match(suite, /kl-intelligence-architecture\.test\.ts/)
  assert.match(intSuite, /AT-INT-09/)
  assert.match(intSuite, /kl-intelligence-architecture\.test\.ts/)

  for (const at of AT_INT_REGISTRY) {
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
    assert.match(intSuite, new RegExp(at.file.replace(/\./g, '\\.')))
  }
  console.log('ok — AT-INT-09: registry AT-INT-00…10 completo')

  // ═══════════════════════════════════════════════════════════════════════════
  // Docs Sprint 3 presentes (fechamento formal em AT-INT-10 / PR-INT-11)
  // ═══════════════════════════════════════════════════════════════════════════
  const docs = [
    'implementation/kl_sprint_3/PR_INT_10_ARCHITECTURE_TESTS_CONSOLIDATION.md',
    'implementation/kl_sprint_3/PR_INT_11_FINAL_CLEANUP.md',
    'implementation/kl_sprint_3/SPRINT_3_ACCEPTANCE.md',
    'implementation/kl_sprint_3/SPRINT_3_CONFORMITY_MATRIX.md',
    'implementation/kl_sprint_3/AV_INT_02_PREPARATION.md',
    'implementation/kl_sprint_3/KL_IMPLEMENTATION_03_EPIC_PLAN.md',
    'implementation/kl_sprint_3/AV_INT_01_ARCHITECTURE_GATE.md',
  ] as const

  for (const doc of docs) {
    assert.equal(existsSync(join(root, doc)), true, `doc ausente: ${doc}`)
  }

  const pr10 = read(
    'implementation/kl_sprint_3/PR_INT_10_ARCHITECTURE_TESTS_CONSOLIDATION.md',
  )
  assert.match(pr10, /Status.*Implementado|Concluído/i)
  assert.match(pr10, /AT-INT-09/)
  assert.match(pr10, /PR-INT-11/)

  const acceptance = read('implementation/kl_sprint_3/SPRINT_3_ACCEPTANCE.md')
  assert.match(acceptance, /PR-INT-11/)
  assert.match(acceptance, /AT-INT-09/)
  assert.match(acceptance, /intelligence-runtime-complete/)

  const matrix = read(
    'implementation/kl_sprint_3/SPRINT_3_CONFORMITY_MATRIX.md',
  )
  assert.match(matrix, /PR-INT-11/)
  assert.match(matrix, /AV-INT-01/)

  const avPrep = read('implementation/kl_sprint_3/AV_INT_02_PREPARATION.md')
  assert.match(avPrep, /PR-INT-11/)
  assert.match(avPrep, /AV-INT-02/)

  const readme = read('knowledge_layer/README.md')
  assert.match(readme, /PR-INT-11/)
  assert.match(readme, /intelligence-runtime-complete|AT-INT-10/)

  const epic = read(
    'implementation/kl_sprint_3/KL_IMPLEMENTATION_03_EPIC_PLAN.md',
  )
  assert.match(epic, /PR-INT-11/)
  assert.match(epic, /SPRINT_3_ACCEPTANCE|intelligence-runtime-complete/i)

  console.log('ok — AT-INT-09: docs Sprint 3 presentes')

  console.log(
    'ok — kl-intelligence-architecture (AT-INT-09) — Sprint Cleanup & Public Surface',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
