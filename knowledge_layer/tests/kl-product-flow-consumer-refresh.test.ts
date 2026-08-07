/**
 * PR-USER-06 — Consumer Refresh Composition (AT-USER-04).
 * Metadata sincronizada em PR-USER-08 (`product-flow-complete`).
 *
 * Valida composição estrutural do refresh dos Consumers:
 * · ordem canônica Dashboard → Study Session → Coach → Review → Practice → Mentor
 * · somente fulfill* (sem outras operações)
 * · ausência de Knowledge Services
 * · ausência de execução
 * · dependências corretas (LearningRefreshPort + LE)
 *
 * Executar: npm run test:kl-product-flow-consumer-refresh
 * Suite: npm run test:kl
 */
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

import { createKnowledgeServices } from '@/knowledge_layer'
import { createLearningEngine } from '@/learning_engine'

import {
  CONSUMER_REFRESH_CHAIN,
  CONSUMER_REFRESH_SEQUENCE,
  FULFILL_PUBLIC_METHODS,
  PRODUCT_FLOW,
  PRODUCT_FLOW_META,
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
      if (/\.(ts|tsx)$/.test(name)) {
        out.push(relative(root, full).replace(/\\/g, '/'))
      }
    }
  }

  walk(abs)
  return out
}

const CANONICAL_CONSUMERS = [
  'dashboard',
  'study_session',
  'coach',
  'review',
  'practice',
  'mentor',
] as const

const CANONICAL_FULFILL = [
  'fulfillDashboard',
  'fulfillStudySession',
  'fulfillCoach',
  'fulfillReview',
  'fulfillPractice',
  'fulfillMentor',
] as const

const BUS_OR_INFRA =
  /\b(new\s+EventBus|createEventBus|createQueue|BullMQ|RabbitMQ|Kafka|WorkerPool)\b|\.subscribe\s*\(|\.publish\s*\(|\.emit\s*\(|\.enqueue\s*\(|\bnew\s+Worker\s*\(/

const EXECUTION_CALLS =
  /\b(fulfillDashboard|fulfillStudySession|fulfillCoach|fulfillReview|fulfillPractice|fulfillMentor|createJob|registerSource|validate|normalize|extract|preparePublication|search\(|retrieve\(|assembleContext|interpret\(|recommend\()\s*\(/

const REFRESH_NEED = {
  intent: 'consumer-refresh',
  scope: { workspace_id: 'ws-user-04', user_id: 'u-1', scope: null },
  trigger: 'recommendations_ready' as const,
  correlation_ref: 'corr-at-user-04',
}

async function run() {
  // -- Metadata --------------------------------------------------------------
  assert.equal(PRODUCT_FLOW_META.status, 'product-flow-complete')
  assert.equal(PRODUCT_FLOW_META.phase, 'PR-USER-08')
  assert.equal(PRODUCT_FLOW_META.projection, true)
  assert.equal(PRODUCT_FLOW_META.learningRefresh, true)
  assert.equal(PRODUCT_FLOW_META.consumerRefresh, true)
  assert.equal(PRODUCT_FLOW_META.execution, false)
  assert.equal(PRODUCT_FLOW_META.eventBus, false)
  assert.equal(PRODUCT_FLOW_META.workers, false)
  assert.equal(PRODUCT_FLOW_META.queues, false)
  assert.equal(PRODUCT_FLOW.pr, 'PR-USER-08')
  assert.equal(PRODUCT_FLOW.sprint, 5)
  assert.deepEqual([...CONSUMER_REFRESH_SEQUENCE], [...CANONICAL_CONSUMERS])
  assert.equal(CONSUMER_REFRESH_SEQUENCE.length, 6)
  assert.deepEqual([...FULFILL_PUBLIC_METHODS], [...CANONICAL_FULFILL])
  assert.deepEqual([...CONSUMER_REFRESH_CHAIN], [
    'LearningRefreshRequested',
    'learning_engine',
    'fulfillDashboard',
    'fulfillStudySession',
    'fulfillCoach',
    'fulfillReview',
    'fulfillPractice',
    'fulfillMentor',
  ])
  console.log('ok — metadata product-flow-complete (PR-USER-08)')

  // -- Artefatos -------------------------------------------------------------
  for (const rel of [
    'knowledge_layer/product_flow/ports/consumer-refresh.port.ts',
    'knowledge_layer/product_flow/ports/consumer-refresh-read.port.ts',
    'knowledge_layer/product_flow/ports/learning-refresh.port.ts',
    'knowledge_layer/product_flow/services/consumer-refresh-composition.service.ts',
    'knowledge_layer/product_flow/services/consumer-refresh-catalog.ts',
    'implementation/product_flow/PR_USER_06_CONSUMER_REFRESH_COMPOSITION.md',
  ]) {
    assert.equal(existsSync(join(root, rel)), true, `ausente: ${rel}`)
  }
  console.log('ok — artefatos PR-USER-06 presentes (meta PR-USER-08)')

  // -- Composição live -------------------------------------------------------
  const ks = createKnowledgeServices()
  const le = createLearningEngine()
  const flow = createProductFlow({
    knowledgeServices: ks,
    learningEngine: le,
  })

  assert.ok(
    flow.consumerRefreshComposition,
    'consumerRefreshComposition composto',
  )
  assert.ok(flow.learningRefresh, 'learningRefresh reutilizado')
  assert.ok(
    flow.learningRefreshOrchestration,
    'learningRefreshOrchestration preservado',
  )

  const sequenceView =
    await flow.consumerRefreshComposition.buildConsumerRefresh(REFRESH_NEED)
  assert.equal(sequenceView.trigger_event, 'LearningRefreshRequested')
  assert.equal(sequenceView.orchestrator, 'learning_engine')
  assert.equal(sequenceView.execution, false)
  assert.equal(sequenceView.eventBus, false)
  assert.equal(sequenceView.fulfillment_only, true)
  assert.equal(sequenceView.knowledge_services, false)
  assert.equal(sequenceView.consumerRefresh, true)
  assert.equal(sequenceView.learningRefresh, true)
  assert.equal(sequenceView.order_valid, true)
  assert.deepEqual([...sequenceView.chain], [...CONSUMER_REFRESH_CHAIN])
  assert.deepEqual(sequenceView.sequence, [...CANONICAL_CONSUMERS])
  assert.deepEqual(sequenceView.fulfill_methods, [...CANONICAL_FULFILL])

  const order =
    await flow.consumerRefreshComposition.resolveRefreshSequence(REFRESH_NEED)
  assert.deepEqual(order, [...CANONICAL_CONSUMERS])
  assert.equal(order[0], 'dashboard')
  assert.equal(order[5], 'mentor')

  const consumers =
    await flow.consumerRefreshComposition.resolveConsumers(REFRESH_NEED)
  assert.equal(consumers.length, 6)
  assert.deepEqual(
    consumers.map((c) => c.consumer),
    [...CANONICAL_CONSUMERS],
  )
  assert.deepEqual(
    consumers.map((c) => c.fulfill_method),
    [...CANONICAL_FULFILL],
  )

  for (const c of consumers) {
    assert.equal(c.via_learning_engine, true)
    assert.equal(c.accesses_knowledge_services, false)
    assert.equal(c.public_port, '@/learning_engine')
    assert.equal(c.executable, false)
    assert.equal(c.refreshed, false)
    assert.match(c.fulfill_method, /^fulfill/)
  }

  const deps =
    await flow.consumerRefreshComposition.resolveDependencies(REFRESH_NEED)
  assert.equal(deps.learning_refresh_port, true)
  assert.equal(deps.learning_engine, true)
  assert.equal(deps.knowledge_services, false)
  assert.equal(deps.fulfill_surfaces_present, true)
  assert.deepEqual(deps.fulfill_surfaces, [...CANONICAL_FULFILL])
  assert.equal(deps.execution, false)
  assert.equal(deps.eventBus, false)
  assert.equal(deps.consumerRefresh, true)

  const view =
    await flow.consumerRefreshComposition.buildConsumerRefreshView(REFRESH_NEED)

  assert.equal(view.orchestrator, 'learning_engine')
  assert.equal(view.execution, false)
  assert.equal(view.eventBus, false)
  assert.equal(view.projection, true)
  assert.equal(view.learningRefresh, true)
  assert.equal(view.consumerRefresh, true)
  assert.equal(view.summary.fulfillment_only, true)
  assert.equal(view.summary.knowledge_services_absent, true)
  assert.equal(view.summary.consumers_via_learning_engine, true)
  assert.equal(view.summary.consumers_access_knowledge_services, false)
  assert.equal(view.summary.order_valid, true)
  assert.equal(view.summary.consumer_count, 6)
  assert.equal(view.summary.fulfill_method_count, 6)
  assert.equal(view.summary.execution, false)
  assert.equal(view.metadata.status, 'product-flow-complete')
  assert.equal(view.metadata.phase, 'PR-USER-08')
  assert.equal(view.metadata.execution, false)
  assert.equal(view.metadata.consumerRefresh, true)
  assert.equal(view.metadata.learningRefresh, true)
  assert.equal(view.status.status, 'product-flow-complete')
  assert.equal(view.status.phase, 'PR-USER-08')
  assert.equal(view.status.consumerRefresh, true)
  assert.equal(view.status.execution, false)
  assert.deepEqual(view.order, [...CANONICAL_CONSUMERS])
  assert.deepEqual(view.fulfill_methods, [...CANONICAL_FULFILL])
  assert.equal(view.dependencies.knowledge_services, false)

  console.log(
    'ok — ordem · fulfill* only · sem KS · dependências · fluxo estrutural',
  )

  // -- Ausência de execução / Event Bus / KS no serviço ----------------------
  const consumerFiles = listTsFiles('knowledge_layer/product_flow').filter(
    (f) => f.includes('consumer-refresh'),
  )
  assert.ok(consumerFiles.length >= 3, 'esperado código de consumer refresh')
  for (const file of consumerFiles) {
    const code = stripComments(read(file))
    assert.doesNotMatch(code, BUS_OR_INFRA, `sem bus/infra em ${file}`)
    assert.doesNotMatch(code, EXECUTION_CALLS, `sem execução em ${file}`)
    assert.doesNotMatch(
      code,
      /\b(upload|ocr|multer|tesseract)\b/i,
      `sem upload/OCR em ${file}`,
    )
  }

  // Serviço de composição não importa / não recebe Knowledge Services
  const compositionSrc = stripComments(
    read(
      'knowledge_layer/product_flow/services/consumer-refresh-composition.service.ts',
    ),
  )
  assert.doesNotMatch(
    compositionSrc,
    /from\s+['"]@\/knowledge_layer['"]/,
    'ConsumerRefreshCompositionService não importa KS',
  )
  assert.doesNotMatch(
    compositionSrc,
    /\bknowledgeServices\b/,
    'ConsumerRefreshCompositionService sem dep KS',
  )
  assert.match(compositionSrc, /LearningRefreshPort/)
  assert.match(compositionSrc, /hasLearningPublicSurfaces/)
  assert.doesNotMatch(compositionSrc, EXECUTION_CALLS)

  const catalogSrc = stripComments(
    read('knowledge_layer/product_flow/services/consumer-refresh-catalog.ts'),
  )
  assert.doesNotMatch(
    catalogSrc,
    /from\s+['"]@\/knowledge_layer['"]|\bcreateKnowledgeServices\b/,
    'catálogo sem import KS',
  )
  assert.doesNotMatch(catalogSrc, EXECUTION_CALLS)
  // Flag de ausência estrutural nos DTOs de consumer refresh
  assert.match(catalogSrc, /knowledge_services:\s*false/)
  assert.match(catalogSrc, /knowledge_services_absent:\s*true/)
  assert.match(catalogSrc, /accesses_knowledge_services:\s*false/)

  const factorySrc = stripComments(
    read('knowledge_layer/product_flow/factories/create-product-flow.ts'),
  )
  assert.match(factorySrc, /createConsumerRefreshCompositionService/)
  assert.doesNotMatch(factorySrc, BUS_OR_INFRA)
  assert.doesNotMatch(factorySrc, EXECUTION_CALLS)

  for (const file of [
    'knowledge_layer/product_flow/ports/consumer-refresh.port.ts',
    'knowledge_layer/product_flow/ports/consumer-refresh-read.port.ts',
  ]) {
    const src = read(file)
    assert.doesNotMatch(src, /from\s+['"]\.\.\/(services|factories|internal)/)
  }

  // Permanentes intocados
  assert.match(
    read('knowledge_layer/product_publication/runtime-meta.ts'),
    /product-publication-runtime-complete/,
  )
  assert.doesNotMatch(
    read('learning_engine/index.ts'),
    /product-flow-complete/,
  )
  assert.doesNotMatch(
    stripComments(read('knowledge_layer/index.ts')),
    /\b(createProductFlow|CONSUMER_REFRESH_SEQUENCE)\b/,
  )

  console.log('ok — ausência de execução / Event Bus / KS; somente composição')
  console.log(
    'ok — kl-product-flow-consumer-refresh (AT-USER-04) — Consumer Refresh Composition · PR-USER-08',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
