/**
 * PR-USER-05 — Learning Refresh Orchestration (AT-USER-03).
 * Metadata evoluída sob PR-USER-08 (`product-flow-complete`).
 *
 * Valida orquestração estrutural do Learning Refresh:
 * · ordem canônica LE → Dashboard → Study Session → Coach → Review → Practice → Mentor
 * · targets corretos
 * · Learning Engine como único orquestrador
 * · consumers não acessam Knowledge Services
 * · ausência de execução / Event Bus / fulfill*
 *
 * Executar: npm run test:kl-product-flow-learning-refresh
 * Suite: npm run test:kl
 */
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

import { createKnowledgeServices } from '@/knowledge_layer'
import { createLearningEngine } from '@/learning_engine'

import {
  PRODUCT_FLOW,
  PRODUCT_FLOW_META,
  REFRESH_FLOW_CHAIN,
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
      if (/\.(ts|tsx)$/.test(name)) {
        out.push(relative(root, full).replace(/\\/g, '/'))
      }
    }
  }

  walk(abs)
  return out
}

const CANONICAL_ORDER = [
  'learning_engine',
  'dashboard',
  'study_session',
  'coach',
  'review',
  'practice',
  'mentor',
] as const

const BUS_OR_INFRA =
  /\b(new\s+EventBus|createEventBus|createQueue|BullMQ|RabbitMQ|Kafka|WorkerPool)\b|\.subscribe\s*\(|\.publish\s*\(|\.emit\s*\(|\.enqueue\s*\(|\bnew\s+Worker\s*\(/

const EXECUTION_CALLS =
  /\b(fulfillDashboard|fulfillStudySession|fulfillCoach|fulfillReview|fulfillPractice|fulfillMentor|createJob|registerSource|validate|normalize|extract|preparePublication|search\(|retrieve\(|assembleContext|interpret\(|recommend\()\s*\(/

const REFRESH_NEED = {
  intent: 'learning-refresh',
  scope: { workspace_id: 'ws-user-03', user_id: 'u-1', scope: null },
  trigger: 'recommendations_ready' as const,
  correlation_ref: 'corr-at-user-03',
}

async function run() {
  // -- Metadata --------------------------------------------------------------
  assert.equal(PRODUCT_FLOW_META.status, 'product-flow-complete')
  assert.equal(PRODUCT_FLOW_META.phase, 'PR-USER-08')
  assert.equal(PRODUCT_FLOW_META.projection, true)
  assert.equal(PRODUCT_FLOW_META.events, true)
  assert.equal(PRODUCT_FLOW_META.learningRefresh, true)
  assert.equal(PRODUCT_FLOW_META.execution, false)
  assert.equal(PRODUCT_FLOW_META.eventBus, false)
  assert.equal(PRODUCT_FLOW_META.workers, false)
  assert.equal(PRODUCT_FLOW_META.queues, false)
  assert.equal(PRODUCT_FLOW.pr, 'PR-USER-08')
  assert.equal(PRODUCT_FLOW.sprint, 5)
  assert.deepEqual([...REFRESH_TARGET_ORDER], [...CANONICAL_ORDER])
  assert.equal(REFRESH_TARGET_ORDER.length, 7)
  assert.deepEqual([...REFRESH_FLOW_CHAIN], [
    'RecommendationsReady',
    'LearningRefreshRequested',
    'learning_engine',
    'refresh_consumers',
  ])
  console.log('ok — metadata product-flow-complete (PR-USER-08)')

  // -- Artefatos -------------------------------------------------------------
  for (const rel of [
    'knowledge_layer/product_flow/ports/learning-refresh-orchestration.port.ts',
    'knowledge_layer/product_flow/ports/learning-refresh-read.port.ts',
    'knowledge_layer/product_flow/ports/learning-refresh.port.ts',
    'knowledge_layer/product_flow/ports/pipeline-event.port.ts',
    'knowledge_layer/product_flow/services/learning-refresh-orchestration.service.ts',
    'knowledge_layer/product_flow/services/learning-refresh-catalog.ts',
    'implementation/product_flow/PR_USER_05_LEARNING_REFRESH_ORCHESTRATION.md',
  ]) {
    assert.equal(existsSync(join(root, rel)), true, `ausente: ${rel}`)
  }
  console.log('ok — artefatos PR-USER-05 presentes (meta PR-USER-08)')

  // -- Composição live -------------------------------------------------------
  const ks = createKnowledgeServices()
  const le = createLearningEngine()
  const flow = createProductFlow({
    knowledgeServices: ks,
    learningEngine: le,
  })

  assert.ok(
    flow.learningRefreshOrchestration,
    'learningRefreshOrchestration composto',
  )
  assert.ok(flow.learningRefresh, 'learningRefresh reutilizado')
  assert.ok(flow.pipelineEventContracts, 'pipelineEventContracts reutilizado')

  const flowView =
    await flow.learningRefreshOrchestration.buildRefreshFlow(REFRESH_NEED)
  assert.equal(flowView.trigger_event, 'RecommendationsReady')
  assert.equal(flowView.refresh_event, 'LearningRefreshRequested')
  assert.equal(flowView.orchestrator, 'learning_engine')
  assert.equal(flowView.execution, false)
  assert.equal(flowView.eventBus, false)
  assert.equal(flowView.learningRefresh, true)
  assert.equal(flowView.order_valid, true)
  assert.deepEqual([...flowView.chain], [...REFRESH_FLOW_CHAIN])
  assert.deepEqual(flowView.order, [...CANONICAL_ORDER])
  assert.deepEqual(flowView.consumer_targets, [
    'dashboard',
    'study_session',
    'coach',
    'review',
    'practice',
    'mentor',
  ])

  const order =
    await flow.learningRefreshOrchestration.resolveRefreshOrder(REFRESH_NEED)
  assert.deepEqual(order, [...CANONICAL_ORDER])
  assert.equal(order[0], 'learning_engine')

  const targets =
    await flow.learningRefreshOrchestration.resolveTargets(REFRESH_NEED)
  assert.equal(targets.length, 7)
  assert.deepEqual(
    targets.map((t) => t.target),
    [...CANONICAL_ORDER],
  )

  const orchestrator = targets.find((t) => t.target === 'learning_engine')
  assert.ok(orchestrator)
  assert.equal(orchestrator.role, 'orchestrator')
  assert.equal(orchestrator.public_port, '@/learning_engine')
  assert.equal(orchestrator.executable, false)
  assert.equal(orchestrator.refreshed, false)

  const consumers = targets.filter((t) => t.role === 'consumer')
  assert.equal(consumers.length, 6)
  for (const c of consumers) {
    assert.equal(c.via_learning_engine, true)
    assert.equal(c.accesses_knowledge_services, false)
    assert.equal(c.public_port, 'consumer')
    assert.equal(c.executable, false)
    assert.equal(c.refreshed, false)
  }

  const view =
    await flow.learningRefreshOrchestration.resolveRefresh(REFRESH_NEED)
  const built =
    await flow.learningRefreshOrchestration.buildRefreshView(REFRESH_NEED)

  for (const refresh of [view, built]) {
    assert.equal(refresh.orchestrator, 'learning_engine')
    assert.equal(refresh.execution, false)
    assert.equal(refresh.eventBus, false)
    assert.equal(refresh.projection, true)
    assert.equal(refresh.learningRefresh, true)
    assert.equal(refresh.summary.learning_engine_sole_orchestrator, true)
    assert.equal(refresh.summary.consumers_via_learning_engine, true)
    assert.equal(refresh.summary.consumers_access_knowledge_services, false)
    assert.equal(refresh.summary.order_valid, true)
    assert.equal(refresh.summary.execution, false)
    assert.equal(refresh.metadata.status, 'product-flow-complete')
    assert.equal(refresh.metadata.phase, 'PR-USER-08')
    assert.equal(refresh.metadata.execution, false)
    assert.equal(refresh.metadata.eventBus, false)
    assert.equal(refresh.metadata.learningRefresh, true)
    assert.equal(refresh.metadata.consumerRefresh, true)
    assert.equal(refresh.status.status, 'product-flow-complete')
    assert.equal(refresh.status.phase, 'PR-USER-08')
    assert.equal(refresh.status.learningRefresh, true)
    assert.equal(refresh.status.consumerRefresh, true)
    assert.equal(refresh.status.execution, false)
    assert.deepEqual(refresh.order, [...CANONICAL_ORDER])
  }

  // Precedência de eventos (cadeia)
  const ready = await flow.pipelineEventContracts.resolveEvent(
    'RecommendationsReady',
  )
  const requested = await flow.pipelineEventContracts.resolveEvent(
    'LearningRefreshRequested',
  )
  assert.ok(ready.order < requested.order)
  assert.equal(ready.consumers[0]?.consumer, 'learning_engine')
  assert.equal(requested.consumers[0]?.consumer, 'learning_engine')

  console.log(
    'ok — ordem · targets · LE orquestrador · consumers sem KS · fluxo estrutural',
  )

  // -- Ausência de execução / Event Bus --------------------------------------
  const refreshFiles = listTsFiles('knowledge_layer/product_flow').filter(
    (f) => f.includes('learning-refresh'),
  )
  assert.ok(refreshFiles.length >= 4, 'esperado código de learning refresh')
  for (const file of refreshFiles) {
    const code = stripComments(read(file))
    assert.doesNotMatch(code, BUS_OR_INFRA, `sem bus/infra em ${file}`)
    assert.doesNotMatch(code, EXECUTION_CALLS, `sem execução em ${file}`)
    assert.doesNotMatch(
      code,
      /\b(upload|ocr|multer|tesseract)\b/i,
      `sem upload/OCR em ${file}`,
    )
  }

  const factorySrc = stripComments(
    read('knowledge_layer/product_flow/factories/create-product-flow.ts'),
  )
  assert.match(factorySrc, /createLearningRefreshOrchestrationService/)
  assert.doesNotMatch(factorySrc, BUS_OR_INFRA)
  assert.doesNotMatch(factorySrc, EXECUTION_CALLS)

  for (const file of [
    'knowledge_layer/product_flow/ports/learning-refresh-orchestration.port.ts',
    'knowledge_layer/product_flow/ports/learning-refresh-read.port.ts',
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
    /\b(createProductFlow|REFRESH_TARGET_ORDER)\b/,
  )

  console.log('ok — ausência de execução / Event Bus; somente composição')
  console.log(
    'ok — kl-product-flow-learning-refresh (AT-USER-03) — Learning Refresh Orchestration · PR-USER-08',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
