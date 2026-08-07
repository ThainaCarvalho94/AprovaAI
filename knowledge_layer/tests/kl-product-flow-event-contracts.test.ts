/**
 * PR-USER-04 — Architectural Event Contracts (AT-USER-02).
 *
 * Valida contratos tipados USER-01 §6 (shortlist Sprint 3):
 * · eventos registrados e ordem canônica
 * · publishers / consumers conceituais
 * · ausência de Event Bus / execução / workers
 * · somente contratos
 *
 * Executar: npm run test:kl-product-flow-events
 * Suite: npm run test:kl
 */
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

import { createKnowledgeServices } from '@/knowledge_layer'
import { createLearningEngine } from '@/learning_engine'

import {
  PIPELINE_EVENT_ORDER,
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

const CANONICAL_EVENTS = [
  'PublicationCompleted',
  'KnowledgeIndexed',
  'InterpretationCompleted',
  'RecommendationsReady',
  'LearningRefreshRequested',
  'DashboardRefreshRequested',
  'StudySessionRefreshRequested',
  'CoachRefreshRequested',
  'ReviewRefreshRequested',
  'PracticeRefreshRequested',
  'MentorRefreshRequested',
  'PipelineFailed',
] as const

const BUS_OR_INFRA =
  /\b(new\s+EventBus|createEventBus|createQueue|BullMQ|RabbitMQ|Kafka|WorkerPool)\b|\.subscribe\s*\(|\.publish\s*\(|\.emit\s*\(|\.enqueue\s*\(|\bnew\s+Worker\s*\(/

const EXECUTION_CALLS =
  /\b(fulfillDashboard|fulfillStudySession|fulfillCoach|fulfillReview|fulfillPractice|fulfillMentor|createJob|registerSource|validate|normalize|extract|preparePublication|search\(|retrieve\(|assembleContext|interpret\(|recommend\()\s*\(/

async function run() {
  // -- Metadata --------------------------------------------------------------
  assert.equal(PRODUCT_FLOW_META.status, 'product-flow-complete')
  assert.equal(PRODUCT_FLOW_META.phase, 'PR-USER-08')
  assert.equal(PRODUCT_FLOW_META.projection, true)
  assert.equal(PRODUCT_FLOW_META.events, true)
  assert.equal(PRODUCT_FLOW_META.learningRefresh, true)
  assert.equal(PRODUCT_FLOW_META.consumerRefresh, true)
  assert.equal(PRODUCT_FLOW_META.execution, false)
  assert.equal(PRODUCT_FLOW_META.eventBus, false)
  assert.equal(PRODUCT_FLOW_META.workers, false)
  assert.equal(PRODUCT_FLOW_META.queues, false)
  assert.equal(PRODUCT_FLOW.pr, 'PR-USER-08')
  assert.deepEqual([...PIPELINE_EVENT_ORDER], [...CANONICAL_EVENTS])
  assert.equal(PIPELINE_EVENT_ORDER.length, 12)
  console.log('ok — metadata product-flow-complete (PR-USER-08); eventos preservados')

  // -- Artefatos -------------------------------------------------------------
  for (const rel of [
    'knowledge_layer/product_flow/ports/pipeline-event.port.ts',
    'knowledge_layer/product_flow/ports/pipeline-event-registry.port.ts',
    'knowledge_layer/product_flow/services/pipeline-event-contract.service.ts',
    'knowledge_layer/product_flow/services/pipeline-event-catalog.ts',
    'implementation/product_flow/PR_USER_04_EVENT_CONTRACTS.md',
  ]) {
    assert.equal(existsSync(join(root, rel)), true, `ausente: ${rel}`)
  }
  console.log('ok — artefatos PR-USER-04 presentes')

  // -- Composição live -------------------------------------------------------
  const ks = createKnowledgeServices()
  const le = createLearningEngine()
  const flow = createProductFlow({
    knowledgeServices: ks,
    learningEngine: le,
  })

  assert.ok(flow.pipelineEventContracts, 'pipelineEventContracts composto')
  assert.ok(flow.pipelineProjection, 'pipelineProjection preservado')

  const listed = await flow.pipelineEventContracts.listEvents()
  assert.equal(listed.length, 12)
  assert.deepEqual(
    listed.map((e) => e.event),
    [...CANONICAL_EVENTS],
  )

  for (let i = 0; i < listed.length; i++) {
    const view = listed[i]!
    assert.equal(view.order, i)
    assert.equal(view.executable, false)
    assert.equal(view.contracts_only, true)
    assert.equal(view.eventBus, false)
    assert.equal(view.projected, true)
    assert.equal(view.publisher.executable, false)
    assert.equal(view.publisher.emits, false)
    assert.ok(view.consumers.length >= 1)
    for (const c of view.consumers) {
      assert.equal(c.executable, false)
      assert.equal(c.subscribes, false)
    }
  }

  // Ordem / precedência E-USER-03 / E-USER-04
  const idx = (id: (typeof CANONICAL_EVENTS)[number]) =>
    listed.findIndex((e) => e.event === id)
  assert.ok(idx('PublicationCompleted') < idx('KnowledgeIndexed'))
  assert.ok(idx('RecommendationsReady') < idx('LearningRefreshRequested'))

  // Publishers / consumers
  const publication = await flow.pipelineEventContracts.resolveEvent(
    'PublicationCompleted',
  )
  assert.equal(publication.publisher.publisher, 'product_publication')
  assert.equal(publication.consumers[0]?.consumer, 'search')

  const pubPublisher =
    await flow.pipelineEventContracts.resolvePublisher('PublicationCompleted')
  assert.equal(pubPublisher.publisher, 'product_publication')
  assert.equal(pubPublisher.emits, false)

  const indexedConsumers =
    await flow.pipelineEventContracts.resolveConsumers('KnowledgeIndexed')
  assert.equal(indexedConsumers[0]?.consumer, 'intelligence')

  // E-USER-05 — refresh de consumers só via LE
  for (const event of [
    'DashboardRefreshRequested',
    'StudySessionRefreshRequested',
    'CoachRefreshRequested',
    'ReviewRefreshRequested',
    'PracticeRefreshRequested',
    'MentorRefreshRequested',
  ] as const) {
    const view = await flow.pipelineEventContracts.resolveEvent(event)
    assert.equal(view.publisher.publisher, 'learning_engine')
    assert.equal(view.consumers[0]?.via_learning_engine, true)
  }

  const contract =
    await flow.pipelineEventContracts.buildEventContract('RecommendationsReady')
  assert.equal(contract.event, 'RecommendationsReady')
  assert.equal(contract.contracts_only, true)
  assert.equal(contract.execution, false)
  assert.equal(contract.eventBus, false)
  assert.equal(contract.workers, false)
  assert.equal(contract.metadata.status, 'product-flow-complete')
  assert.equal(contract.metadata.phase, 'PR-USER-08')
  assert.equal(contract.metadata.learningRefresh, true)
  assert.equal(contract.order_valid, true)
  assert.equal(contract.publisher.publisher, 'recommendation')
  assert.equal(contract.consumers[0]?.consumer, 'learning_engine')

  console.log('ok — eventos · publishers · consumers · ordem canônica')

  // -- Ausência de Event Bus / execução --------------------------------------
  const eventFiles = listTsFiles('knowledge_layer/product_flow').filter(
    (f) => f.includes('pipeline-event'),
  )
  assert.ok(eventFiles.length >= 4, 'esperado código de event contracts')
  for (const file of eventFiles) {
    const src = read(file)
    const code = stripComments(src)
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
  assert.match(factorySrc, /createPipelineEventContractService/)
  assert.doesNotMatch(factorySrc, BUS_OR_INFRA)
  assert.doesNotMatch(factorySrc, EXECUTION_CALLS)

  // Ports não importam services
  for (const file of [
    'knowledge_layer/product_flow/ports/pipeline-event.port.ts',
    'knowledge_layer/product_flow/ports/pipeline-event-registry.port.ts',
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
    read('knowledge_layer/product_publication/runtime-meta.ts'),
    /pipeline-event-contracts|product-flow-complete/,
  )
  assert.doesNotMatch(
    stripComments(read('knowledge_layer/index.ts')),
    /\b(createProductFlow|PIPELINE_EVENT_ORDER)\b/,
  )

  console.log('ok — ausência de Event Bus / execução; somente contratos')
  console.log(
    'ok — kl-product-flow-event-contracts (AT-USER-02) — Architectural Event Contracts · PR-USER-08 meta',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
