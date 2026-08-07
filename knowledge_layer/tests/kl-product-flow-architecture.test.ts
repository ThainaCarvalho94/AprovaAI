/**
 * PR-USER-07 — Architecture Tests & Cleanup (identidade sincronizada em PR-USER-08).
 * AT-USER-05 — Product Flow Architecture.
 *
 * Consolida invariantes da composição Product Flow sem alterar comportamento:
 * - Boundary
 * - Dependency Direction
 * - Pipeline Projection
 * - Event Contracts
 * - Learning Refresh
 * - Consumer Refresh
 * - Public Surface
 * - Runtime Metadata `product-flow-complete`
 * - Registry AT-USER-00…06
 * - Documentation Sync
 * - Invariantes AV-USER-01
 *
 * Executar: npm run test:kl-product-flow-architecture
 * Suite Product Flow: npm run test:kl-product-flow
 * Suite completa: npm run test:kl
 */
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

import { createKnowledgeServices } from '@/knowledge_layer'
import { createLearningEngine } from '@/learning_engine'

import {
  CONSUMER_REFRESH_SEQUENCE,
  KL_PRODUCT_FLOW_CONTRACTS,
  KL_PRODUCT_FLOW_FACTORIES,
  KL_PRODUCT_FLOW_INTERNAL,
  KL_PRODUCT_FLOW_SERVICES,
  KL_PRODUCT_FLOW_TYPES,
  PIPELINE_EVENT_ORDER,
  PIPELINE_STAGE_ORDER,
  PRODUCT_FLOW,
  PRODUCT_FLOW_META,
  REFRESH_TARGET_ORDER,
  createProductFlow,
} from '../product_flow'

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
  'consumer_integration',
  'types',
  'utils',
] as const

const FORBIDDEN_EXTERNAL_PRODUCT_FLOW =
  /from\s+['"]@\/knowledge_layer\/product_flow(?:\/[^'"]*)?['"]|from\s+['"](?:\.\.\/)*knowledge_layer\/product_flow(?:\/[^'"]*)?['"]/

const FORBIDDEN_FLOW_IMPORT =
  /from\s+['"](?:\.\.\/)+(?:core|processing|repositories|search|intelligence|acquisition|product_publication)(?:\/[^'"]*)?['"]|from\s+['"]@\/knowledge_layer\/(?:core|processing|repositories|search|intelligence|acquisition|product_publication|services|ports|factories|internal)(?:\/[^'"]*)?['"]|from\s+['"]@\/consumer_integration(?:\/[^'"]*)?['"]|from\s+['"](?:\.\.\/)*consumer_integration(?:\/[^'"]*)?['"]|from\s+['"][^'"]*mentor(?:[_/-]ai)?[^'"]*['"]|from\s+['"]@\/learning_engine\/(?:internal|services|factories|hooks|types|utils|repositories|constants)(?:\/[^'"]*)?['"]/i

const FORBIDDEN_RUNTIME_SYMBOLS =
  /\b(createSearchRuntime|createIntelligenceRuntime|createConsumerIntegrationRuntime|createLearningEngine|createAcquisitionRuntime|createProductPublicationRuntime|SEARCH_RUNTIME|KNOWLEDGE_INTELLIGENCE_RUNTIME|INTELLIGENCE_RUNTIME|CONSUMER_INTEGRATION_RUNTIME|KNOWLEDGE_ACQUISITION_RUNTIME|ACQUISITION_RUNTIME|PRODUCT_PUBLICATION_RUNTIME)\b/

const AT_USER_REGISTRY = [
  {
    id: 'AT-USER-00',
    script: 'test:kl-product-flow-boundary',
    file: 'knowledge_layer/tests/kl-product-flow-boundary.test.ts',
    covers: 'Boundary',
  },
  {
    id: 'AT-USER-01',
    script: 'test:kl-product-flow-projection',
    file: 'knowledge_layer/tests/kl-product-flow-pipeline-projection.test.ts',
    covers: 'Pipeline Projection',
  },
  {
    id: 'AT-USER-02',
    script: 'test:kl-product-flow-events',
    file: 'knowledge_layer/tests/kl-product-flow-event-contracts.test.ts',
    covers: 'Event Contracts',
  },
  {
    id: 'AT-USER-03',
    script: 'test:kl-product-flow-learning-refresh',
    file: 'knowledge_layer/tests/kl-product-flow-learning-refresh.test.ts',
    covers: 'Learning Refresh',
  },
  {
    id: 'AT-USER-04',
    script: 'test:kl-product-flow-consumer-refresh',
    file: 'knowledge_layer/tests/kl-product-flow-consumer-refresh.test.ts',
    covers: 'Consumer Refresh',
  },
  {
    id: 'AT-USER-05',
    script: 'test:kl-product-flow-architecture',
    file: 'knowledge_layer/tests/kl-product-flow-architecture.test.ts',
    covers: 'Architecture / Registry / Docs Sync',
  },
  {
    id: 'AT-USER-06',
    script: 'test:kl-product-flow-docs',
    file: 'knowledge_layer/tests/kl-product-flow-docs-sync.test.ts',
    covers: 'Docs Sync / Completion',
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
  // Runtime Metadata (PR-USER-08)
  // ═══════════════════════════════════════════════════════════════════════════
  assert.equal(PRODUCT_FLOW_META.phase, 'PR-USER-08')
  assert.equal(
    PRODUCT_FLOW_META.status,
    'product-flow-complete',
  )
  assert.equal(PRODUCT_FLOW.pr, 'PR-USER-08')
  assert.equal(PRODUCT_FLOW.sprint, 5)
  assert.equal(PRODUCT_FLOW.status, 'product-flow-complete')
  assert.equal(PRODUCT_FLOW_META.composition, 'product-flow')
  assert.equal(PRODUCT_FLOW_META.knowledgeServices, true)
  assert.equal(PRODUCT_FLOW_META.learningEngine, true)
  assert.equal(PRODUCT_FLOW_META.pipeline, true)
  assert.equal(PRODUCT_FLOW_META.projection, true)
  assert.equal(PRODUCT_FLOW_META.events, true)
  assert.equal(PRODUCT_FLOW_META.learningRefresh, true)
  assert.equal(PRODUCT_FLOW_META.consumerRefresh, true)
  assert.equal(PRODUCT_FLOW_META.execution, false)
  assert.equal(PRODUCT_FLOW_META.eventBus, false)
  assert.equal(PRODUCT_FLOW_META.workers, false)
  assert.equal(PRODUCT_FLOW_META.queues, false)
  assert.equal(PRODUCT_FLOW_META.ui, false)
  assert.equal(PRODUCT_FLOW_META.upload, false)
  assert.equal(PRODUCT_FLOW_META.ocr, false)
  assert.equal(PRODUCT_FLOW_META.processing, false)
  assert.equal(PRODUCT_FLOW_META.migrations, false)
  assert.equal(PRODUCT_FLOW_META.persistence, false)
  assert.equal(PRODUCT_FLOW_META.wired, true)
  assert.equal(
    PRODUCT_FLOW_META.foundation,
    'foundation-runtime-complete',
  )
  assert.equal(PRODUCT_FLOW_META.search, 'search-runtime-complete')
  assert.equal(
    PRODUCT_FLOW_META.intelligence,
    'intelligence-runtime-complete',
  )
  assert.equal(
    PRODUCT_FLOW_META.consumerIntegration,
    'consumer-integration-complete',
  )
  assert.equal(
    PRODUCT_FLOW_META.acquisition,
    'acquisition-runtime-complete',
  )
  assert.equal(
    PRODUCT_FLOW_META.productPublication,
    'product-publication-runtime-complete',
  )

  assert.equal(KL_PRODUCT_FLOW_SERVICES.phase, 'PR-USER-08')
  assert.equal(
    KL_PRODUCT_FLOW_SERVICES.status,
    'product-flow-complete',
  )
  assert.equal(KL_PRODUCT_FLOW_SERVICES.execution, false)
  assert.equal(KL_PRODUCT_FLOW_SERVICES.pipelineProjection, true)
  assert.equal(KL_PRODUCT_FLOW_SERVICES.pipelineEventContracts, true)
  assert.equal(KL_PRODUCT_FLOW_SERVICES.learningRefreshOrchestration, true)
  assert.equal(KL_PRODUCT_FLOW_SERVICES.consumerRefreshComposition, true)
  assert.equal(KL_PRODUCT_FLOW_FACTORIES.phase, 'PR-USER-08')
  assert.equal(KL_PRODUCT_FLOW_FACTORIES.composesOnly, true)
  assert.equal(KL_PRODUCT_FLOW_CONTRACTS.phase, 'PR-USER-08')
  assert.equal(KL_PRODUCT_FLOW_TYPES.phase, 'PR-USER-08')
  assert.equal(KL_PRODUCT_FLOW_INTERNAL.phase, 'PR-USER-08')
  assert.equal(KL_PRODUCT_FLOW_CONTRACTS.exposesAggregates, false)
  assert.equal(KL_PRODUCT_FLOW_CONTRACTS.exposesRepositories, false)
  assert.equal(KL_PRODUCT_FLOW_CONTRACTS.exposesEventBus, false)
  assert.equal(KL_PRODUCT_FLOW_CONTRACTS.exposesInternalRuntimes, false)
  console.log(
    'ok — AT-USER-05: identidade PR-USER-08 / product-flow-complete',
  )

  // ═══════════════════════════════════════════════════════════════════════════
  // Public Surface — Product Flow NÃO vaza no barrel KS
  // ═══════════════════════════════════════════════════════════════════════════
  const publicBarrel = stripComments(read('knowledge_layer/index.ts'))
  assert.doesNotMatch(publicBarrel, /from\s+['"]\.\/product_flow/)
  assert.doesNotMatch(
    publicBarrel,
    /\b(createProductFlow|PRODUCT_FLOW|PRODUCT_FLOW_META|PIPELINE_STAGE_ORDER|CONSUMER_REFRESH_SEQUENCE)\b/,
  )
  assert.match(publicBarrel, /createKnowledgeServices/)

  const externalFiles = listExternalTsFiles()
  for (const file of externalFiles) {
    const src = read(file)
    assert.doesNotMatch(
      src,
      FORBIDDEN_EXTERNAL_PRODUCT_FLOW,
      `AT-USER-05: ${file} não pode importar knowledge_layer/product_flow`,
    )
    assert.doesNotMatch(
      src,
      /\bcreateProductFlow\b/,
      `AT-USER-05: createProductFlow vazou: ${file}`,
    )
  }
  console.log(
    `ok — AT-USER-05: Public Surface — Product Flow encapsulado (${externalFiles.length} externos)`,
  )

  // ═══════════════════════════════════════════════════════════════════════════
  // Boundary + Dependency Direction
  // ═══════════════════════════════════════════════════════════════════════════
  const flowTs = listTsFiles('knowledge_layer/product_flow').filter(
    (f) => !f.includes('/tests/'),
  )
  for (const file of flowTs) {
    const src = read(file)
    const code = stripComments(src)
    assert.doesNotMatch(
      src,
      FORBIDDEN_FLOW_IMPORT,
      `AT-USER-05: DD — import proibido: ${file}`,
    )
    assert.doesNotMatch(
      code,
      FORBIDDEN_RUNTIME_SYMBOLS,
      `AT-USER-05: DD — símbolo runtime interno: ${file}`,
    )
  }

  const factorySrc = stripComments(
    read('knowledge_layer/product_flow/factories/create-product-flow.ts'),
  )
  assert.match(factorySrc, /from\s+['"]@\/knowledge_layer['"]/)
  assert.match(factorySrc, /from\s+['"]@\/learning_engine['"]/)
  assert.match(factorySrc, /createConsumerRefreshCompositionService/)
  assert.match(factorySrc, /createLearningRefreshOrchestrationService/)
  assert.match(factorySrc, /createPipelineProjectionService/)
  assert.match(factorySrc, /createPipelineEventContractService/)
  assert.doesNotMatch(
    factorySrc,
    /\b(createKnowledgeServices|createLearningEngine)\s*\(/,
  )
  console.log('ok — AT-USER-05: Boundary + Dependency Direction (só KS + LE)')

  // ═══════════════════════════════════════════════════════════════════════════
  // Pipeline Projection · Event Contracts · Learning Refresh · Consumer Refresh
  // ═══════════════════════════════════════════════════════════════════════════
  assert.equal(PIPELINE_STAGE_ORDER.length, 13)
  assert.equal(PIPELINE_STAGE_ORDER[0], 'requested')
  assert.equal(PIPELINE_STAGE_ORDER[12], 'consumed')
  assert.equal(PIPELINE_EVENT_ORDER.length, 12)
  assert.equal(PIPELINE_EVENT_ORDER[0], 'PublicationCompleted')
  assert.equal(PIPELINE_EVENT_ORDER[11], 'PipelineFailed')
  assert.equal(REFRESH_TARGET_ORDER.length, 7)
  assert.equal(REFRESH_TARGET_ORDER[0], 'learning_engine')
  assert.equal(CONSUMER_REFRESH_SEQUENCE.length, 6)
  assert.equal(CONSUMER_REFRESH_SEQUENCE[0], 'dashboard')
  assert.equal(CONSUMER_REFRESH_SEQUENCE[5], 'mentor')

  const ks = createKnowledgeServices()
  const le = createLearningEngine()
  const flow = createProductFlow({
    knowledgeServices: ks,
    learningEngine: le,
  })

  assert.ok(flow.pipelineProjection)
  assert.ok(flow.pipelineEventContracts)
  assert.ok(flow.learningRefreshOrchestration)
  assert.ok(flow.consumerRefreshComposition)

  const need = {
    intent: 'validate-pipeline-contracts',
    scope: { workspace_id: 'w', user_id: null, scope: null },
    correlation_ref: null,
  }
  const refreshNeed = {
    intent: 'validate-learning-refresh',
    scope: { workspace_id: 'w', user_id: null, scope: null },
    trigger: 'recommendations_ready' as const,
    correlation_ref: null,
  }

  const projection = await flow.pipelineProjection.buildPipeline(need)
  assert.equal(projection.execution, false)
  assert.equal(projection.projection, true)
  assert.equal(projection.stages.length, 13)
  assert.equal(projection.status.status, 'product-flow-complete')
  assert.equal(projection.status.phase, 'PR-USER-08')

  const events = await flow.pipelineEventContracts.listEvents()
  assert.equal(events.length, 12)
  assert.equal(events[0]?.eventBus, false)
  assert.equal(events[0]?.executable, false)

  const refresh =
    await flow.learningRefreshOrchestration.buildRefreshView(refreshNeed)
  assert.equal(refresh.execution, false)
  assert.equal(refresh.orchestrator, 'learning_engine')
  assert.equal(refresh.order.length, 7)
  assert.equal(refresh.metadata.status, 'product-flow-complete')

  const consumer =
    await flow.consumerRefreshComposition.buildConsumerRefreshView(refreshNeed)
  assert.equal(consumer.execution, false)
  assert.equal(consumer.orchestrator, 'learning_engine')
  assert.equal(consumer.order.length, 6)
  assert.equal(consumer.dependencies.knowledge_services, false)
  assert.equal(
    consumer.metadata.status,
    'product-flow-complete',
  )
  console.log(
    'ok — AT-USER-05: Pipeline Projection · Events · Learning Refresh · Consumer Refresh',
  )

  // ═══════════════════════════════════════════════════════════════════════════
  // Permanentes preservados (AV-USER-01)
  // ═══════════════════════════════════════════════════════════════════════════
  assert.match(
    read('knowledge_layer/services/runtime-meta.ts'),
    /foundation-runtime-complete/,
  )
  assert.match(
    read('knowledge_layer/search/runtime-meta.ts'),
    /search-runtime-complete/,
  )
  assert.match(
    read('knowledge_layer/intelligence/runtime-meta.ts'),
    /intelligence-runtime-complete/,
  )
  assert.match(
    read('consumer_integration/runtime-meta.ts'),
    /consumer-integration-complete/,
  )
  assert.match(
    read('knowledge_layer/acquisition/runtime-meta.ts'),
    /acquisition-runtime-complete/,
  )
  assert.match(
    read('knowledge_layer/product_publication/runtime-meta.ts'),
    /product-publication-runtime-complete/,
  )
  assert.doesNotMatch(
    read('knowledge_layer/product_publication/runtime-meta.ts'),
    /product-flow-complete/,
  )
  assert.doesNotMatch(
    read('learning_engine/index.ts'),
    /product-flow-complete/,
  )
  console.log(
    'ok — AT-USER-05: permanentes Foundation/Search/INT/CI/Acquisition/PUB/LE intocados',
  )

  // ═══════════════════════════════════════════════════════════════════════════
  // Registry AT-USER-00…06 + scripts
  // ═══════════════════════════════════════════════════════════════════════════
  const packageJson = read('package.json')
  const suite = read('knowledge_layer/tests/kl-suite.ts')
  const userSuite = read('knowledge_layer/tests/kl-product-flow-suite.ts')

  assert.match(packageJson, /"test:kl-product-flow-architecture"/)
  assert.match(packageJson, /"test:kl-product-flow-docs"/)
  assert.match(packageJson, /"test:kl-product-flow"/)
  assert.match(packageJson, /"test:kl"/)
  assert.match(suite, /AT-USER-05/)
  assert.match(suite, /AT-USER-06/)
  assert.match(suite, /kl-product-flow-architecture\.test\.ts/)
  assert.match(suite, /kl-product-flow-docs-sync\.test\.ts/)
  assert.match(userSuite, /AT-USER-05/)
  assert.match(userSuite, /AT-USER-06/)
  assert.match(userSuite, /kl-product-flow-architecture\.test\.ts/)
  assert.match(userSuite, /kl-product-flow-docs-sync\.test\.ts/)

  for (const at of AT_USER_REGISTRY) {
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
    assert.match(userSuite, new RegExp(at.file.replace(/\./g, '\\.')))
  }
  console.log('ok — AT-USER-05: registry AT-USER-00…06 completo')

  // ═══════════════════════════════════════════════════════════════════════════
  // Documentation Sync
  // ═══════════════════════════════════════════════════════════════════════════
  const docs = [
    'implementation/product_flow/PR_USER_07_ARCHITECTURE_TESTS_CLEANUP.md',
    'implementation/product_flow/PR_USER_08_FINAL_CLEANUP.md',
    'implementation/product_flow/AV_USER_02_PREPARATION.md',
    'implementation/product_flow/SPRINT_USER_ACCEPTANCE.md',
    'implementation/product_flow/SPRINT_USER_CONFORMITY_MATRIX.md',
    'implementation/product_flow/PRODUCT_03_IMPLEMENTATION_PLAN.md',
    'implementation/product_flow/AV_USER_01_ARCHITECTURE_GATE.md',
    'knowledge_layer/product_flow/REAL_USER_PIPELINE_ARCHITECTURE.md',
    'knowledge_layer/README.md',
  ] as const

  for (const doc of docs) {
    assert.equal(existsSync(join(root, doc)), true, `doc ausente: ${doc}`)
  }

  const pr07 = read(
    'implementation/product_flow/PR_USER_07_ARCHITECTURE_TESTS_CLEANUP.md',
  )
  assert.match(pr07, /Status.*Implementado|Concluído/i)
  assert.match(pr07, /AT-USER-05/)
  assert.match(pr07, /PR-USER-08/)
  assert.match(pr07, /product-flow-architecture-tests-cleanup/)

  const pr08 = read(
    'implementation/product_flow/PR_USER_08_FINAL_CLEANUP.md',
  )
  assert.match(pr08, /Status.*Implementado|Concluído/i)
  assert.match(pr08, /AT-USER-06/)
  assert.match(pr08, /product-flow-complete/)
  assert.match(pr08, /AV-USER-02/)

  const acceptance = read(
    'implementation/product_flow/SPRINT_USER_ACCEPTANCE.md',
  )
  assert.match(acceptance, /PR-USER-08/)
  assert.match(acceptance, /AT-USER-05/)
  assert.match(acceptance, /AT-USER-06/)
  assert.match(acceptance, /product-flow-complete/)

  const matrix = read(
    'implementation/product_flow/SPRINT_USER_CONFORMITY_MATRIX.md',
  )
  assert.match(matrix, /PR-USER-08/)
  assert.match(matrix, /product-flow-complete/)
  assert.match(matrix, /AT-USER-05/)
  assert.match(matrix, /AT-USER-06/)
  assert.match(matrix, /AV-USER-01/)

  const epic = read(
    'implementation/product_flow/PRODUCT_03_IMPLEMENTATION_PLAN.md',
  )
  assert.match(epic, /PR-USER-08/)
  assert.match(epic, /product-flow-complete/)
  assert.match(epic, /AT-USER-05/)
  assert.match(epic, /AT-USER-06/)

  const readme = read('knowledge_layer/README.md')
  assert.match(readme, /PR-USER-08/)
  assert.match(readme, /product-flow-complete/)
  assert.match(
    readme,
    /AT-USER-00…06|AT-USER-00\.\.\.06|AT-USER-00…AT-USER-06|AT-USER-06/,
  )
  assert.match(readme, /test:kl-product-flow/)

  const user01 = read(
    'knowledge_layer/product_flow/REAL_USER_PIPELINE_ARCHITECTURE.md',
  )
  assert.match(user01, /PR-USER-08/)
  assert.match(user01, /product-flow-complete|AT-USER-06/)

  console.log('ok — AT-USER-05: Documentation Sync')

  console.log(
    'ok — kl-product-flow-architecture (AT-USER-05) — Product Flow Architecture · PR-USER-08',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
