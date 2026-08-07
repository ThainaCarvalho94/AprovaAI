/**
 * PR-CI-10 — Architecture Tests & Consolidation (identidade sincronizada em PR-CI-11).
 * AT-CI-09 — Consumer Integration Architecture.
 *
 * Consolida invariantes da Sprint 4 sem alterar comportamento:
 * - Consumers → Learning Engine → Consumer Runtime → Knowledge Services
 * - Foundation / Search / Intelligence preservados e encapsulados
 * - porta única KS; sem bypass / imports profundos / ciclos
 * - DTOs públicos; Aggregates / Repositories / Providers não expostos
 * - runtime metadata consistente (`consumer-integration-complete`)
 * - registry AT-CI-00…09
 *
 * Executar: npm run test:kl-ci-architecture
 * Suite CI: npm run test:kl-ci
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
  CI_CONTRACTS,
  CI_FACTORIES,
  CI_INTERNAL,
  CI_SERVICES,
  CI_TYPES,
  CONSUMER_INTEGRATION_RUNTIME,
  CONSUMER_INTEGRATION_RUNTIME_META,
  createConsumerIntegrationRuntime,
} from '../../consumer_integration'
import { createLearningEngine, LE_FACTORIES } from '../../learning_engine'
import { INTELLIGENCE_RUNTIME_META } from '../intelligence'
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

const PRODUCT_SCAN_ROOTS = [
  'app',
  'components',
  'hooks',
  'lib',
  'modules',
  'platform',
  'repositories',
  'services',
  'types',
  'utils',
] as const

const FORBIDDEN_PRODUCT_TO_KL =
  /from\s+['"]@\/knowledge_layer(?:\/[^'"]*)?['"]|from\s+['"](?:\.\.\/)+knowledge_layer(?:\/[^'"]*)?['"]/

const FORBIDDEN_PRODUCT_TO_CI =
  /from\s+['"]@\/consumer_integration(?:\/[^'"]*)?['"]|from\s+['"](?:\.\.\/)*consumer_integration(?:\/[^'"]*)?['"]/

const FORBIDDEN_LE_TO_KS =
  /from\s+['"]@\/knowledge_layer(?:\/[^'"]*)?['"]|from\s+['"](?:\.\.\/)+knowledge_layer(?:\/[^'"]*)?['"]/

const FORBIDDEN_CI_TO_LE =
  /from\s+['"]@\/learning_engine(?:\/[^'"]*)?['"]|from\s+['"](?:\.\.\/)*learning_engine(?:\/[^'"]*)?['"]/

const FORBIDDEN_DEEP_KL =
  /from\s+['"]@\/knowledge_layer\/(search|intelligence|core|processing|repositories|internal|persistence)(?:\/[^'"]*)?['"]|from\s+['"](?:\.\.\/)+knowledge_layer\/(search|intelligence|core|processing|repositories|internal|persistence)(?:\/[^'"]*)?['"]/

const FORBIDDEN_RUNTIME_SYMBOLS =
  /\b(createSearchRuntime|createIntelligenceRuntime|SEARCH_RUNTIME|KNOWLEDGE_INTELLIGENCE_RUNTIME|INTELLIGENCE_RUNTIME)\b/

const AGGREGATE_OR_REPO =
  /\b(KlVersionSnapshot|KlDocumentSnapshot|KlChunkSnapshot|KL_CORE_REPOSITORY|KL_PROCESSING_REPOSITORY|SourceRepository|DocumentRepository|VersionRepository|ChunkRepository|AssetRepository)\b/

const PROVIDER_LEAK =
  /\b(InterpretationStrategyProvider|RecommendationStrategyProvider|DerivedStrategyProvider|EmbeddingServicePort|IndexServicePort)\b/

const NEED = {
  intent: 'at-ci-09',
  scope: { workspace_id: 'ws-ci-09', user_id: null, scope: null },
}

const AT_CI_REGISTRY = [
  {
    id: 'AT-CI-00',
    script: 'test:kl-ci-boundary',
    file: 'knowledge_layer/tests/kl-ci-boundary.test.ts',
  },
  {
    id: 'AT-CI-01',
    script: 'test:kl-ci-ks',
    file: 'knowledge_layer/tests/kl-ci-knowledge-services.test.ts',
  },
  {
    id: 'AT-CI-02',
    script: 'test:kl-ci-le',
    file: 'knowledge_layer/tests/kl-ci-learning-engine.test.ts',
  },
  {
    id: 'AT-CI-03',
    script: 'test:kl-ci-dashboard',
    file: 'knowledge_layer/tests/kl-ci-dashboard.test.ts',
  },
  {
    id: 'AT-CI-04',
    script: 'test:kl-ci-session',
    file: 'knowledge_layer/tests/kl-ci-session.test.ts',
  },
  {
    id: 'AT-CI-05',
    script: 'test:kl-ci-coach',
    file: 'knowledge_layer/tests/kl-ci-coach.test.ts',
  },
  {
    id: 'AT-CI-06',
    script: 'test:kl-ci-review',
    file: 'knowledge_layer/tests/kl-ci-review.test.ts',
  },
  {
    id: 'AT-CI-07',
    script: 'test:kl-ci-practice',
    file: 'knowledge_layer/tests/kl-ci-practice.test.ts',
  },
  {
    id: 'AT-CI-08',
    script: 'test:kl-ci-mentor',
    file: 'knowledge_layer/tests/kl-ci-mentor.test.ts',
  },
  {
    id: 'AT-CI-09',
    script: 'test:kl-ci-architecture',
    file: 'knowledge_layer/tests/kl-ci-architecture.test.ts',
  },
] as const

function listProductTsFiles(): string[] {
  const files: string[] = []
  for (const dir of PRODUCT_SCAN_ROOTS) {
    files.push(...listTsFiles(dir))
  }
  return files.filter(
    (f) =>
      !f.startsWith('knowledge_layer/') &&
      !f.startsWith('consumer_integration/') &&
      !f.startsWith('learning_engine/'),
  )
}

async function run() {
  // ═══════════════════════════════════════════════════════════════════════════
  // Identidade Consumer Integration (preservada sob PR-CI-11)
  // ═══════════════════════════════════════════════════════════════════════════
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.phase, 'PR-CI-11')
  assert.equal(
    CONSUMER_INTEGRATION_RUNTIME_META.status,
    'consumer-integration-complete',
  )
  assert.equal(CONSUMER_INTEGRATION_RUNTIME.pr, 'PR-CI-11')
  assert.equal(CONSUMER_INTEGRATION_RUNTIME.status, 'consumer-integration-complete')
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.wired, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.learningEngine, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.knowledgeServices, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.mentorAi, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.dashboard, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.studySession, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.guidedStudy, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.coach, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.review, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.practice, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.mentor, true)
  for (const key of [
    'dashboard',
    'studySession',
    'guidedStudy',
    'coach',
    'review',
    'practice',
    'mentor',
  ] as const) {
    assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.consumersWired[key], true)
  }
  assert.equal(
    CONSUMER_INTEGRATION_RUNTIME_META.foundation,
    'foundation-runtime-complete',
  )
  assert.equal(
    CONSUMER_INTEGRATION_RUNTIME_META.search,
    'search-runtime-complete',
  )
  assert.equal(
    CONSUMER_INTEGRATION_RUNTIME_META.intelligence,
    'intelligence-runtime-complete',
  )

  assert.equal(CI_SERVICES.phase, 'PR-CI-11')
  assert.equal(CI_SERVICES.status, 'consumer-integration-complete')
  assert.equal(CI_FACTORIES.phase, 'PR-CI-11')
  assert.equal(CI_FACTORIES.composesOnly, true)
  assert.equal(CI_CONTRACTS.phase, 'PR-CI-11')
  assert.equal(CI_CONTRACTS.consumesKnowledgeServices, true)
  assert.equal(CI_CONTRACTS.exposesKnowledgeServices, false)
  assert.equal(CI_CONTRACTS.exposesLearningEngine, false)
  assert.equal(CI_TYPES.phase, 'PR-CI-11')
  assert.equal(CI_TYPES.exposesAggregates, false)
  assert.equal(CI_INTERNAL.phase, 'PR-CI-11')
  assert.equal(CI_INTERNAL.knowledgeServices, true)

  assert.equal(KNOWLEDGE_LAYER_RUNTIME.status, 'foundation-runtime-complete')
  assert.equal(SEARCH_RUNTIME_META.status, 'search-runtime-complete')
  assert.equal(
    INTELLIGENCE_RUNTIME_META.status,
    'intelligence-runtime-complete',
  )
  assert.equal(INTELLIGENCE_RUNTIME_META.consumersWired, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesIntelligenceRuntimeFactory, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesEmbedding, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesSearchIndex, false)
  assert.equal(LE_FACTORIES.consumerIntegration, true)
  assert.equal(LE_FACTORIES.knowledgeServices, false)
  assert.equal(LE_FACTORIES.composesOnly, true)
  console.log(
    'ok — AT-CI-09: identidade PR-CI-11 / consumer-integration-complete; runtimes inferiores preservados',
  )

  // ═══════════════════════════════════════════════════════════════════════════
  // Consumers → Learning Engine only
  // ═══════════════════════════════════════════════════════════════════════════
  const productFiles = listProductTsFiles()
  for (const file of productFiles) {
    const src = read(file)
    assert.doesNotMatch(
      src,
      FORBIDDEN_PRODUCT_TO_KL,
      `AT-CI-09: product ↛ Knowledge Layer: ${file}`,
    )
    assert.doesNotMatch(
      src,
      FORBIDDEN_PRODUCT_TO_CI,
      `AT-CI-09: product ↛ Consumer Integration: ${file}`,
    )
    assert.doesNotMatch(
      src,
      FORBIDDEN_RUNTIME_SYMBOLS,
      `AT-CI-09: product sem runtime interno: ${file}`,
    )
  }
  console.log(
    `ok — AT-CI-09: Consumers acessam apenas Learning Engine (${productFiles.length} arquivos)`,
  )

  // ═══════════════════════════════════════════════════════════════════════════
  // Learning Engine → Consumer Runtime only
  // ═══════════════════════════════════════════════════════════════════════════
  const leFiles = listTsFiles('learning_engine').filter(
    (f) => !f.includes('/tests/'),
  )
  for (const file of leFiles) {
    const code = stripComments(read(file))
    assert.doesNotMatch(
      code,
      FORBIDDEN_LE_TO_KS,
      `AT-CI-09: LE ↛ Knowledge Services: ${file}`,
    )
    assert.doesNotMatch(
      code,
      FORBIDDEN_DEEP_KL,
      `AT-CI-09: LE ↛ KL profundo: ${file}`,
    )
    assert.doesNotMatch(
      code,
      FORBIDDEN_RUNTIME_SYMBOLS,
      `AT-CI-09: LE sem createSearch/IntelligenceRuntime: ${file}`,
    )
  }
  const leFactory = stripComments(
    read('learning_engine/factories/create-learning-engine.ts'),
  )
  assert.match(leFactory, /createConsumerIntegrationRuntime/)
  assert.match(leFactory, /from\s+['"]@\/consumer_integration['"]/)
  assert.match(leFactory, /fulfillDashboard/)
  assert.match(leFactory, /fulfillMentor/)
  console.log('ok — AT-CI-09: Learning Engine acessa apenas Consumer Runtime')

  // ═══════════════════════════════════════════════════════════════════════════
  // Consumer Runtime → Knowledge Services only (barrel)
  // ═══════════════════════════════════════════════════════════════════════════
  const ciFiles = listTsFiles('consumer_integration')
  for (const file of ciFiles) {
    const src = read(file)
    const code = stripComments(src)
    assert.doesNotMatch(
      code,
      FORBIDDEN_CI_TO_LE,
      `AT-CI-09: CI ↛ LE (ciclo): ${file}`,
    )
    assert.doesNotMatch(
      code,
      FORBIDDEN_DEEP_KL,
      `AT-CI-09: CI ↛ KL profundo: ${file}`,
    )
    assert.doesNotMatch(
      code,
      FORBIDDEN_RUNTIME_SYMBOLS,
      `AT-CI-09: CI sem runtime interno: ${file}`,
    )
    assert.doesNotMatch(
      code,
      AGGREGATE_OR_REPO,
      `AT-CI-09: CI sem Aggregate/Repository: ${file}`,
    )
    assert.doesNotMatch(
      code,
      PROVIDER_LEAK,
      `AT-CI-09: CI sem Provider interno: ${file}`,
    )
  }
  const adapter = stripComments(
    read('consumer_integration/internal/knowledge-services.adapter.ts'),
  )
  assert.match(adapter, /from\s+['"]@\/knowledge_layer['"]/)
  assert.match(adapter, /createKnowledgeServices/)
  console.log(
    'ok — AT-CI-09: Consumer Runtime acessa apenas Knowledge Services (barrel)',
  )

  // ═══════════════════════════════════════════════════════════════════════════
  // Knowledge Services = porta única; Search / Intelligence encapsulados
  // ═══════════════════════════════════════════════════════════════════════════
  const barrel = stripComments(read('knowledge_layer/index.ts'))
  assert.match(barrel, /createKnowledgeServices/)
  assert.doesNotMatch(barrel, /export\s+\*\s+from/)
  assert.doesNotMatch(
    barrel,
    /from\s+['"]\.\/(internal|core|processing|repositories|search|intelligence)/,
  )
  assert.doesNotMatch(
    barrel,
    /\b(createSearchRuntime|createIntelligenceRuntime|createConsumerIntegrationRuntime|createLearningEngine)\b/,
  )

  const kl = createKnowledgeServices()
  const status = kl.getRuntimeStatus()
  assert.equal(status.publicDoor, 'knowledge-services')
  assert.equal(status.searchRuntime, true)
  assert.equal(status.intelligenceRuntime, true)
  assert.equal(status.assetOnSurface, false)

  const externalForEncapsulation = [
    ...productFiles,
    ...leFiles,
    ...ciFiles,
  ]
  for (const file of externalForEncapsulation) {
    const src = read(file)
    assert.doesNotMatch(
      src,
      /from\s+['"]@\/knowledge_layer\/search(?:\/[^'"]*)?['"]/,
      `Search encapsulado: ${file}`,
    )
    assert.doesNotMatch(
      src,
      /from\s+['"]@\/knowledge_layer\/intelligence(?:\/[^'"]*)?['"]/,
      `Intelligence encapsulada: ${file}`,
    )
  }
  console.log(
    'ok — AT-CI-09: KS porta única; Foundation isolada; Search/Intelligence encapsulados',
  )

  // ═══════════════════════════════════════════════════════════════════════════
  // Smoke: todos os consumers funcionais + DTOs públicos
  // ═══════════════════════════════════════════════════════════════════════════
  const le = createLearningEngine()
  const dash = await le.fulfillDashboard(NEED)
  const session = await le.fulfillStudySession({ ...NEED, session_id: null })
  const coach = await le.fulfillCoach(NEED)
  const review = await le.fulfillReview(NEED)
  const practice = await le.fulfillPractice(NEED)
  const mentor = await le.fulfillMentor(NEED)

  for (const view of [dash, session, coach, review, practice, mentor]) {
    assert.equal(view.metadata.wired, true)
    assert.equal(view.runtime_status.knowledge_services, true)
    const json = JSON.stringify(view)
    assert.doesNotMatch(json, AGGREGATE_OR_REPO)
    assert.doesNotMatch(json, PROVIDER_LEAK)
    assert.doesNotMatch(
      json,
      /InterpretationView|SignalBundle|KlEmbeddingRef|KlSearchIndexRef/,
    )
  }

  const ci = createConsumerIntegrationRuntime()
  assert.ok(ci.dashboard)
  assert.ok(ci.studySession)
  assert.ok(ci.guidedStudy)
  assert.ok(ci.coach)
  assert.ok(ci.review)
  assert.ok(ci.practice)
  assert.ok(ci.mentor)

  const publicTypes = stripComments(
    read('consumer_integration/ports/public-types.ts'),
  )
  assert.match(publicTypes, /DashboardConsumerView/)
  assert.match(publicTypes, /StudySessionConsumerView/)
  assert.match(publicTypes, /CoachConsumerView/)
  assert.match(publicTypes, /ReviewConsumerView/)
  assert.match(publicTypes, /PracticeConsumerView/)
  assert.match(publicTypes, /MentorConsumerView/)
  assert.doesNotMatch(publicTypes, AGGREGATE_OR_REPO)
  assert.doesNotMatch(publicTypes, PROVIDER_LEAK)
  console.log(
    'ok — AT-CI-09: todos os consumers funcionais; apenas DTOs públicos; sem Aggregate/Repo/Provider',
  )

  // ═══════════════════════════════════════════════════════════════════════════
  // Dependency Direction + sem ciclo
  // Product → LE → CI → KS → Intelligence → Search → Foundation
  // ═══════════════════════════════════════════════════════════════════════════
  const servicesTs = listTsFiles('knowledge_layer/services')
  for (const file of servicesTs) {
    const src = read(file)
    assert.doesNotMatch(
      src,
      /from\s+['"]@\/learning_engine/,
      `KS ↛ LE: ${file}`,
    )
    assert.doesNotMatch(
      src,
      /from\s+['"]@\/consumer_integration/,
      `KS ↛ CI: ${file}`,
    )
  }

  const intelligenceTs = listTsFiles('knowledge_layer/intelligence').filter(
    (f) => !f.includes('/tests/'),
  )
  for (const file of intelligenceTs) {
    const src = read(file)
    assert.doesNotMatch(src, /from\s+['"]@\/learning_engine/, `INT ↛ LE: ${file}`)
    assert.doesNotMatch(
      src,
      /from\s+['"]@\/consumer_integration/,
      `INT ↛ CI: ${file}`,
    )
  }

  const searchTs = listTsFiles('knowledge_layer/search').filter(
    (f) => !f.includes('/tests/'),
  )
  for (const file of searchTs) {
    const src = read(file)
    assert.doesNotMatch(
      src,
      /from\s+['"]@\/knowledge_layer\/intelligence/,
      `Search ↛ Intelligence: ${file}`,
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
  console.log(
    'ok — AT-CI-09: Dependency Direction sem bypass e sem ciclo',
  )

  // ═══════════════════════════════════════════════════════════════════════════
  // Registry AT-CI-00…09 + scripts
  // ═══════════════════════════════════════════════════════════════════════════
  const packageJson = read('package.json')
  const suite = read('knowledge_layer/tests/kl-suite.ts')
  const ciSuite = read('knowledge_layer/tests/kl-ci-suite.ts')

  assert.match(packageJson, /"test:kl-ci-architecture"/)
  assert.match(packageJson, /"test:kl-ci"/)
  assert.match(packageJson, /"test:kl"/)
  assert.match(suite, /AT-CI-09/)
  assert.match(suite, /kl-ci-architecture\.test\.ts/)
  assert.match(ciSuite, /AT-CI-09/)
  assert.match(ciSuite, /kl-ci-architecture\.test\.ts/)

  for (const at of AT_CI_REGISTRY) {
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
    assert.match(ciSuite, new RegExp(at.file.replace(/\./g, '\\.')))
  }
  console.log('ok — AT-CI-09: registry AT-CI-00…09 completo')

  // ═══════════════════════════════════════════════════════════════════════════
  // Docs Sprint 4 presentes (fechamento formal em AT-CI-10 / PR-CI-11)
  // ═══════════════════════════════════════════════════════════════════════════
  const docs = [
    'implementation/consumer_integration/PR_CI_10_ARCHITECTURE_TESTS_CONSOLIDATION.md',
    'implementation/consumer_integration/SPRINT_4_ACCEPTANCE.md',
    'implementation/consumer_integration/SPRINT_4_CONFORMITY_MATRIX.md',
    'implementation/consumer_integration/AV_CI_02_PREPARATION.md',
    'implementation/consumer_integration/CI_IMPLEMENTATION_01_EPIC_PLAN.md',
    'implementation/consumer_integration/AV_CI_01_ARCHITECTURE_GATE.md',
  ] as const

  for (const doc of docs) {
    assert.equal(existsSync(join(root, doc)), true, `doc ausente: ${doc}`)
  }

  const pr10 = read(
    'implementation/consumer_integration/PR_CI_10_ARCHITECTURE_TESTS_CONSOLIDATION.md',
  )
  assert.match(pr10, /Status.*Implementado|Concluído/i)
  assert.match(pr10, /AT-CI-09/)
  assert.match(pr10, /PR-CI-11/)

  const acceptance = read(
    'implementation/consumer_integration/SPRINT_4_ACCEPTANCE.md',
  )
  assert.match(acceptance, /PR-CI-11/)
  assert.match(acceptance, /AT-CI-09/)
  assert.match(acceptance, /consumer-integration-complete/)

  const matrix = read(
    'implementation/consumer_integration/SPRINT_4_CONFORMITY_MATRIX.md',
  )
  assert.match(matrix, /PR-CI-11/)
  assert.match(matrix, /AV-CI-01/)

  const avPrep = read(
    'implementation/consumer_integration/AV_CI_02_PREPARATION.md',
  )
  assert.match(avPrep, /PR-CI-11/)
  assert.match(avPrep, /AV-CI-02/)
  assert.match(avPrep, /consumer-integration-complete/)

  const readme = read('knowledge_layer/README.md')
  assert.match(readme, /PR-CI-11/)
  assert.match(readme, /consumer-integration-complete|AT-CI-09/)

  const epic = read(
    'implementation/consumer_integration/CI_IMPLEMENTATION_01_EPIC_PLAN.md',
  )
  assert.match(epic, /PR-CI-11/)
  assert.match(epic, /consumer-integration-complete/)
  assert.match(epic, /AT-CI-09/)

  console.log('ok — AT-CI-09: docs Sprint 4 presentes')

  console.log(
    'ok — kl-ci-architecture (AT-CI-09) — Consumer Integration Architecture',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
