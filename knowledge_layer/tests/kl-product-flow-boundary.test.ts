/**
 * PR-USER-02…07 — Product Flow Boundary (AT-USER-00).
 *
 * Valida fronteira da composição Product Flow: barrels, metadata,
 * ports públicos, factory composição-only, imports proibidos,
 * ausência de execução e preservação dos runtimes permanentes.
 * PR-USER-08: metadata product-flow-complete + ConsumerRefreshPort.
 *
 * Executar: npm run test:kl-product-flow-boundary
 * Suite: npm run test:kl
 */
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

import { createKnowledgeServices } from '@/knowledge_layer'
import { createLearningEngine } from '@/learning_engine'

import {
  KL_PRODUCT_FLOW_CONTRACTS,
  KL_PRODUCT_FLOW_FACTORIES,
  KL_PRODUCT_FLOW_INTERNAL,
  KL_PRODUCT_FLOW_SERVICES,
  KL_PRODUCT_FLOW_TYPES,
  PIPELINE_EVENT_ORDER,
  PIPELINE_STAGE_ORDER,
  PIPELINE_STEP_ORDER,
  PRODUCT_FLOW,
  PRODUCT_FLOW_META,
  ProductFlowError,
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

const FLOW_DIRS = [
  'knowledge_layer/product_flow/ports',
  'knowledge_layer/product_flow/services',
  'knowledge_layer/product_flow/factories',
  'knowledge_layer/product_flow/internal',
  'knowledge_layer/product_flow/types',
] as const

/**
 * Product Flow → nunca runtimes internos / CI direto / mentor.
 * Portas públicas `@/knowledge_layer` e `@/learning_engine` são permitidas.
 */
const FORBIDDEN_FLOW_IMPORT =
  /from\s+['"](?:\.\.\/)+(?:core|processing|repositories|search|intelligence|acquisition|product_publication)(?:\/[^'"]*)?['"]|from\s+['"]@\/knowledge_layer\/(?:core|processing|repositories|search|intelligence|acquisition|product_publication|services|ports|factories|internal)(?:\/[^'"]*)?['"]|from\s+['"]@\/consumer_integration(?:\/[^'"]*)?['"]|from\s+['"](?:\.\.\/)*consumer_integration(?:\/[^'"]*)?['"]|from\s+['"][^'"]*mentor(?:[_/-]ai)?[^'"]*['"]|from\s+['"]@\/learning_engine\/(?:internal|services|factories|hooks|types|utils|repositories|constants)(?:\/[^'"]*)?['"]/i

const FORBIDDEN_RUNTIME_SYMBOLS =
  /\b(createSearchRuntime|createIntelligenceRuntime|createConsumerIntegrationRuntime|createLearningEngine|createAcquisitionRuntime|createProductPublicationRuntime|SEARCH_RUNTIME|KNOWLEDGE_INTELLIGENCE_RUNTIME|INTELLIGENCE_RUNTIME|CONSUMER_INTEGRATION_RUNTIME|KNOWLEDGE_ACQUISITION_RUNTIME|ACQUISITION_RUNTIME|PRODUCT_PUBLICATION_RUNTIME)\b/

const SQL_OR_DB =
  /from\s+['"]@\/lib\/supabase|createClient\(|\.from\(['"`]|(\b(select|insert|update|delete)\s+from\b)/i

const AGGREGATE_OR_REPO =
  /\b(KlVersionSnapshot|KlDocumentSnapshot|KlChunkSnapshot|KL_CORE_REPOSITORY|KL_PROCESSING_REPOSITORY|SourceRepository|DocumentRepository|VersionRepository|ChunkRepository|AssetRepository)\b/

const UPLOAD_OR_OCR =
  /from\s+['"][^'"]*(multer|formidable|pdf-parse|tesseract|ocr)[^'"]*['"]|\b(multer|formidable|pdf-parse|tesseract)\b|\bFormData\b|\bcreateReadStream\b|\bfs\.readFile\b/i

const EXECUTION_CALLS =
  /\b(fulfillDashboard|fulfillStudySession|fulfillCoach|fulfillReview|fulfillPractice|fulfillMentor|createJob|registerSource|validate|normalize|extract|preparePublication|search\(|retrieve\(|assembleContext|interpret\(|recommend\()\s*\(/

const NEED = {
  intent: 'validate-pipeline-contracts',
  scope: { workspace_id: 'w', user_id: null, scope: null },
  correlation_ref: null,
}

const REFRESH_NEED = {
  intent: 'validate-learning-refresh',
  scope: { workspace_id: 'w', user_id: null, scope: null },
  trigger: 'recommendations_ready' as const,
  correlation_ref: null,
}

async function run() {
  // -- Estrutura da composição -----------------------------------------------
  assert.equal(
    existsSync(join(root, 'knowledge_layer/product_flow/index.ts')),
    true,
  )
  assert.equal(
    existsSync(join(root, 'knowledge_layer/product_flow/runtime-meta.ts')),
    true,
  )
  for (const dir of FLOW_DIRS) {
    assert.equal(
      existsSync(join(root, dir)),
      true,
      `diretório Product Flow ausente: ${dir}`,
    )
    assert.equal(
      existsSync(join(root, dir, 'index.ts')),
      true,
      `barrel ausente: ${dir}/index.ts`,
    )
  }
  console.log('ok — composição knowledge_layer/product_flow/** presente')

  // -- Metadata --------------------------------------------------------------
  assert.equal(PRODUCT_FLOW_META.status, 'product-flow-complete')
  assert.equal(PRODUCT_FLOW_META.phase, 'PR-USER-08')
  assert.equal(PRODUCT_FLOW_META.knowledgeServices, true)
  assert.equal(PRODUCT_FLOW_META.learningEngine, true)
  assert.equal(PRODUCT_FLOW_META.pipeline, true)
  assert.equal(PRODUCT_FLOW_META.projection, true)
  assert.equal(PRODUCT_FLOW_META.execution, false)
  assert.equal(PRODUCT_FLOW_META.events, true)
  assert.equal(PRODUCT_FLOW_META.learningRefresh, true)
  assert.equal(PRODUCT_FLOW_META.consumerRefresh, true)
  assert.equal(PRODUCT_FLOW_META.ui, false)
  assert.equal(PRODUCT_FLOW_META.wired, true)
  assert.equal(PRODUCT_FLOW_META.composition, 'product-flow')
  assert.equal(PRODUCT_FLOW_META.upload, false)
  assert.equal(PRODUCT_FLOW_META.ocr, false)
  assert.equal(PRODUCT_FLOW_META.processing, false)
  assert.equal(PRODUCT_FLOW_META.eventBus, false)
  assert.equal(PRODUCT_FLOW_META.workers, false)
  assert.equal(PRODUCT_FLOW_META.migrations, false)
  assert.equal(PRODUCT_FLOW_META.persistence, false)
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
  assert.equal(PRODUCT_FLOW.status, 'product-flow-complete')
  assert.equal(PRODUCT_FLOW.pr, 'PR-USER-08')
  assert.equal(PRODUCT_FLOW.sprint, 5)
  assert.equal(PRODUCT_FLOW.execution, false)
  assert.equal(PRODUCT_FLOW.projection, true)
  assert.equal(PRODUCT_FLOW.events, true)
  assert.equal(PRODUCT_FLOW.learningRefresh, true)
  assert.equal(PRODUCT_FLOW.consumerRefresh, true)
  assert.equal(KL_PRODUCT_FLOW_SERVICES.execution, false)
  assert.equal(KL_PRODUCT_FLOW_SERVICES.orchestratesOnly, true)
  assert.equal(KL_PRODUCT_FLOW_SERVICES.pipelineProjection, true)
  assert.equal(KL_PRODUCT_FLOW_SERVICES.pipelineEventContracts, true)
  assert.equal(KL_PRODUCT_FLOW_SERVICES.learningRefreshOrchestration, true)
  assert.equal(KL_PRODUCT_FLOW_SERVICES.consumerRefreshComposition, true)
  assert.equal(KL_PRODUCT_FLOW_FACTORIES.composesOnly, true)
  assert.equal(KL_PRODUCT_FLOW_FACTORIES.wired, true)
  assert.equal(KL_PRODUCT_FLOW_FACTORIES.execution, false)
  assert.equal(KL_PRODUCT_FLOW_FACTORIES.pipelineProjection, true)
  assert.equal(KL_PRODUCT_FLOW_FACTORIES.pipelineEventContracts, true)
  assert.equal(KL_PRODUCT_FLOW_FACTORIES.learningRefreshOrchestration, true)
  assert.equal(KL_PRODUCT_FLOW_FACTORIES.consumerRefreshComposition, true)
  assert.equal(KL_PRODUCT_FLOW_FACTORIES.events, true)
  assert.equal(KL_PRODUCT_FLOW_FACTORIES.learningRefresh, true)
  assert.equal(KL_PRODUCT_FLOW_FACTORIES.consumerRefresh, true)
  assert.equal(KL_PRODUCT_FLOW_CONTRACTS.execution, false)
  assert.equal(KL_PRODUCT_FLOW_CONTRACTS.projection, true)
  assert.equal(KL_PRODUCT_FLOW_CONTRACTS.events, true)
  assert.equal(KL_PRODUCT_FLOW_CONTRACTS.learningRefresh, true)
  assert.equal(KL_PRODUCT_FLOW_CONTRACTS.consumerRefresh, true)
  assert.equal(KL_PRODUCT_FLOW_CONTRACTS.exposesInternalRuntimes, false)
  assert.equal(KL_PRODUCT_FLOW_CONTRACTS.exposesEventBus, false)
  assert.equal(KL_PRODUCT_FLOW_TYPES.contractsOnly, true)
  assert.equal(KL_PRODUCT_FLOW_TYPES.projection, true)
  assert.equal(KL_PRODUCT_FLOW_TYPES.events, true)
  assert.equal(KL_PRODUCT_FLOW_TYPES.learningRefresh, true)
  assert.equal(KL_PRODUCT_FLOW_TYPES.consumerRefresh, true)
  assert.equal(KL_PRODUCT_FLOW_INTERNAL.reserved, false)
  assert.equal(KL_PRODUCT_FLOW_INTERNAL.wired, true)
  assert.equal(KL_PRODUCT_FLOW_INTERNAL.projection, true)
  assert.equal(KL_PRODUCT_FLOW_INTERNAL.events, true)
  assert.equal(KL_PRODUCT_FLOW_INTERNAL.learningRefresh, true)
  assert.equal(KL_PRODUCT_FLOW_INTERNAL.consumerRefresh, true)
  assert.equal(KL_PRODUCT_FLOW_INTERNAL.stores, false)
  assert.equal(PIPELINE_STEP_ORDER.length, 8)
  assert.deepEqual([...PIPELINE_STEP_ORDER], [
    'import',
    'acquisition',
    'publication',
    'search',
    'intelligence',
    'learning_engine',
    'consumer_integration',
    'consumers',
  ])
  assert.equal(PIPELINE_STAGE_ORDER.length, 13)
  assert.equal(PIPELINE_STAGE_ORDER[0], 'requested')
  assert.equal(PIPELINE_STAGE_ORDER[12], 'consumed')
  assert.equal(PIPELINE_EVENT_ORDER.length, 12)
  assert.equal(PIPELINE_EVENT_ORDER[0], 'PublicationCompleted')
  assert.equal(PIPELINE_EVENT_ORDER[11], 'PipelineFailed')
  console.log('ok — metadata product-flow-complete (PR-USER-08)')

  // -- Barrel do módulo ------------------------------------------------------
  const barrel = read('knowledge_layer/product_flow/index.ts')
  const barrelCode = stripComments(barrel)
  assert.match(barrel, /Applications NÃO importam|Boundary Freeze/i)
  assert.match(barrelCode, /PRODUCT_FLOW/)
  assert.match(barrelCode, /createProductFlow/)
  assert.match(barrelCode, /ProductFlowServicePort/)
  assert.match(barrelCode, /PipelineCoordinatorPort/)
  assert.match(barrelCode, /LearningRefreshPort/)
  assert.match(barrelCode, /KnowledgePipelinePort/)
  assert.match(barrelCode, /PipelineProjectionPort/)
  assert.match(barrelCode, /PipelineProjectionReadPort/)
  assert.match(barrelCode, /PipelineEventPort/)
  assert.match(barrelCode, /PipelineEventRegistryPort/)
  assert.match(barrelCode, /ConsumerRefreshPort/)
  assert.match(barrelCode, /ConsumerRefreshReadPort/)
  assert.match(barrelCode, /ProductFlowNeed/)
  assert.match(barrelCode, /PipelineStateView/)
  assert.match(barrelCode, /PipelineProjectionView/)
  assert.match(barrelCode, /PipelineEventContract/)
  assert.match(barrelCode, /ConsumerRefreshView/)
  assert.match(barrelCode, /PIPELINE_STAGE_ORDER/)
  assert.match(barrelCode, /PIPELINE_EVENT_ORDER/)
  assert.match(barrelCode, /CONSUMER_REFRESH_SEQUENCE/)
  assert.doesNotMatch(barrel, /export\s+\*\s+from/)
  assert.doesNotMatch(barrelCode, AGGREGATE_OR_REPO)
  assert.doesNotMatch(barrelCode, /\bboundedContext\b/)
  console.log('ok — barrel Product Flow organizado (composição, não BC)')

  // -- Isolamento ------------------------------------------------------------
  const flowFiles = listTsFiles('knowledge_layer/product_flow').filter(
    (f) => f.endsWith('.ts') || f.endsWith('.tsx'),
  )
  assert.ok(flowFiles.length >= 8, 'esperado código em product_flow/')
  for (const file of flowFiles) {
    const src = read(file)
    const code = stripComments(src)
    assert.doesNotMatch(
      src,
      FORBIDDEN_FLOW_IMPORT,
      `Product Flow isolado — import proibido em ${file}`,
    )
    assert.doesNotMatch(
      code,
      FORBIDDEN_RUNTIME_SYMBOLS,
      `Product Flow sem símbolos de runtime interno: ${file}`,
    )
    assert.doesNotMatch(src, SQL_OR_DB, `Product Flow sem SQL/DB: ${file}`)
    assert.doesNotMatch(
      code,
      UPLOAD_OR_OCR,
      `Product Flow sem upload/OCR: ${file}`,
    )
    assert.doesNotMatch(
      src,
      /from\s+['"]@\/(?:app|modules|components)/,
      `Product Flow ↛ Product UI: ${file}`,
    )
    assert.doesNotMatch(
      src,
      /create\s+table\s+kl_/i,
      `Product Flow sem DDL: ${file}`,
    )
  }

  // Deve importar somente portas públicas (barrels).
  const factorySrc = read(
    'knowledge_layer/product_flow/factories/create-product-flow.ts',
  )
  assert.match(factorySrc, /from\s+['"]@\/knowledge_layer['"]/)
  assert.match(factorySrc, /from\s+['"]@\/learning_engine['"]/)
  assert.match(factorySrc, /KnowledgeServices/)
  assert.match(factorySrc, /LearningEngineRuntime/)
  assert.doesNotMatch(
    stripComments(factorySrc),
    EXECUTION_CALLS,
    'Factory não executa fulfill*/pipeline',
  )
  assert.doesNotMatch(
    stripComments(factorySrc),
    /\b(createKnowledgeServices|createLearningEngine)\s*\(/,
    'Factory não instancia KS/LE — recebe deps',
  )
  console.log(
    `ok — isolamento Product Flow (${flowFiles.length} arquivos; só portas públicas; sem runtime interno)`,
  )

  // -- Ports desacoplados ----------------------------------------------------
  const portFiles = listTsFiles('knowledge_layer/product_flow/ports')
  for (const file of portFiles) {
    const src = read(file)
    assert.doesNotMatch(
      src,
      /from\s+['"]\.\.\/(services|factories|internal)/,
      `Ports sem Services/Factories/Internal: ${file}`,
    )
    assert.doesNotMatch(
      stripComments(src),
      AGGREGATE_OR_REPO,
      `Ports sem aggregates/repos: ${file}`,
    )
  }
  for (const rel of [
    'knowledge_layer/product_flow/ports/product-flow.port.ts',
    'knowledge_layer/product_flow/ports/pipeline-coordinator.port.ts',
    'knowledge_layer/product_flow/ports/learning-refresh.port.ts',
    'knowledge_layer/product_flow/ports/knowledge-pipeline.port.ts',
    'knowledge_layer/product_flow/ports/pipeline-projection.port.ts',
    'knowledge_layer/product_flow/ports/pipeline-projection-read.port.ts',
    'knowledge_layer/product_flow/ports/pipeline-event.port.ts',
    'knowledge_layer/product_flow/ports/pipeline-event-registry.port.ts',
    'knowledge_layer/product_flow/ports/learning-refresh-orchestration.port.ts',
    'knowledge_layer/product_flow/ports/learning-refresh-read.port.ts',
    'knowledge_layer/product_flow/ports/consumer-refresh.port.ts',
    'knowledge_layer/product_flow/ports/consumer-refresh-read.port.ts',
    'knowledge_layer/product_flow/ports/public-types.ts',
  ]) {
    assert.equal(existsSync(join(root, rel)), true, `port ausente: ${rel}`)
  }
  console.log('ok — ports Product Flow desacoplados')

  // -- Factory + validação de contratos (sem execução) -----------------------
  const ks = createKnowledgeServices()
  const le = createLearningEngine()
  const flow = createProductFlow({
    knowledgeServices: ks,
    learningEngine: le,
  })

  assert.ok(flow.productFlow, 'productFlow composto')
  assert.ok(flow.coordinator, 'coordinator composto')
  assert.ok(flow.knowledgePipeline, 'knowledgePipeline composto')
  assert.ok(flow.learningRefresh, 'learningRefresh composto')
  assert.ok(flow.pipelineProjection, 'pipelineProjection composto')
  assert.ok(flow.pipelineEventContracts, 'pipelineEventContracts composto')
  assert.ok(
    flow.learningRefreshOrchestration,
    'learningRefreshOrchestration composto',
  )
  assert.ok(
    flow.consumerRefreshComposition,
    'consumerRefreshComposition composto',
  )

  const meta = flow.productFlow.getMetadata()
  assert.equal(meta.status, 'product-flow-complete')
  assert.equal(meta.execution, false)
  assert.equal(meta.projection, true)
  assert.equal(meta.events, true)
  assert.equal(meta.learningRefresh, true)
  assert.equal(meta.consumerRefresh, true)

  const status = flow.productFlow.getStatus()
  assert.equal(status.status, 'product-flow-complete')
  assert.equal(status.phase, 'PR-USER-08')
  assert.equal(status.projection, true)
  assert.equal(status.execution, false)
  assert.equal(status.events, true)
  assert.equal(status.learningRefresh, true)
  assert.equal(status.consumerRefresh, true)
  assert.equal(status.ui, false)

  const state = await flow.productFlow.validatePipeline(NEED)
  assert.equal(state.execution, false)
  assert.equal(state.contracts_only, true)
  assert.equal(state.order_valid, true)
  assert.equal(state.steps.length, 8)
  for (const step of state.steps) {
    assert.equal(step.executable, false)
    assert.equal(step.contract_valid, true)
  }
  assert.equal(state.steps[0]?.step, 'import')
  assert.equal(state.steps[7]?.step, 'consumers')

  const coordinated = await flow.coordinator.coordinate(NEED)
  assert.equal(coordinated.execution, false)
  assert.equal(coordinated.order_valid, true)

  const knowledgeState =
    await flow.knowledgePipeline.validateKnowledgeContracts(NEED)
  assert.equal(knowledgeState.execution, false)

  const refreshStatus =
    await flow.learningRefresh.validateRefreshContract(REFRESH_NEED)
  assert.equal(refreshStatus.execution, false)
  assert.equal(refreshStatus.status, 'product-flow-complete')
  assert.equal(refreshStatus.projection, true)
  assert.equal(refreshStatus.events, true)
  assert.equal(refreshStatus.learningRefresh, true)
  assert.equal(refreshStatus.consumerRefresh, true)

  const refreshView =
    await flow.learningRefreshOrchestration.buildRefreshView(REFRESH_NEED)
  assert.equal(refreshView.execution, false)
  assert.equal(refreshView.orchestrator, 'learning_engine')
  assert.equal(refreshView.learningRefresh, true)
  assert.equal(refreshView.order.length, 7)

  const consumerRefreshView =
    await flow.consumerRefreshComposition.buildConsumerRefreshView(REFRESH_NEED)
  assert.equal(consumerRefreshView.execution, false)
  assert.equal(consumerRefreshView.orchestrator, 'learning_engine')
  assert.equal(consumerRefreshView.consumerRefresh, true)
  assert.equal(consumerRefreshView.order.length, 6)
  assert.equal(consumerRefreshView.dependencies.knowledge_services, false)

  const projection = await flow.pipelineProjection.buildPipeline(NEED)
  assert.equal(projection.execution, false)
  assert.equal(projection.projection, true)
  assert.equal(projection.persistence, false)
  assert.equal(projection.events, true)
  assert.equal(projection.stages.length, 13)
  assert.equal(projection.order_valid, true)
  assert.equal(projection.current_stage, 'requested')

  const events = await flow.pipelineEventContracts.listEvents()
  assert.equal(events.length, 12)
  assert.equal(events[0]?.event, 'PublicationCompleted')
  assert.equal(events[0]?.executable, false)
  assert.equal(events[0]?.eventBus, false)

  await assert.rejects(
    () =>
      flow.productFlow.validatePipeline({
        intent: '',
        scope: { workspace_id: 'w', user_id: null, scope: null },
        correlation_ref: null,
      }),
    (err: unknown) =>
      err instanceof ProductFlowError && err.code === 'INVALID_INPUT',
    'validatePipeline exige intent',
  )

  // Garantir que validate* não chamou fulfill* (LE ainda "frio").
  const servicesSrc = listTsFiles('knowledge_layer/product_flow/services')
    .map((f) => stripComments(read(f)))
    .join('\n')
  assert.doesNotMatch(
    servicesSrc,
    /\.fulfillDashboard\s*\(|\.fulfillStudySession\s*\(|\.fulfillCoach\s*\(|\.fulfillReview\s*\(|\.fulfillPractice\s*\(|\.fulfillMentor\s*\(/,
    'Services não invocam fulfill*',
  )
  assert.doesNotMatch(
    servicesSrc,
    /\.acquisition\.\w+\s*\(|\.productPublication\.\w+\.\w+\s*\(|\.search\.\w+\s*\(|\.intelligence\.\w+\s*\(/,
    'Services não invocam métodos KS de execução',
  )
  console.log(
    'ok — factory + validação de contratos; nenhuma execução de etapa',
  )

  // -- Factories composição-only ---------------------------------------------
  assert.match(factorySrc, /composi|composes/i)
  assert.match(factorySrc, /createProductFlow/)
  assert.match(factorySrc, /createLearningRefreshOrchestrationService/)
  assert.match(factorySrc, /createConsumerRefreshCompositionService/)
  assert.match(factorySrc, /from\s+['"]\.\.\/services/)
  assert.doesNotMatch(stripComments(factorySrc), SQL_OR_DB)
  for (const file of listTsFiles('knowledge_layer/product_flow/services')) {
    assert.doesNotMatch(
      read(file),
      /from\s+['"]\.\.\/factories/,
      `ciclo Services → Factories: ${file}`,
    )
  }
  console.log('ok — factories composição-only; sem ciclo')

  // -- Runtimes permanentes preservados --------------------------------------
  const foundationMeta = read('knowledge_layer/services/runtime-meta.ts')
  assert.match(foundationMeta, /foundation-runtime-complete/)
  assert.doesNotMatch(foundationMeta, /product-flow/)

  const searchMeta = read('knowledge_layer/search/runtime-meta.ts')
  assert.match(searchMeta, /search-runtime-complete/)
  assert.doesNotMatch(searchMeta, /product-flow/)

  const intelligenceMeta = read(
    'knowledge_layer/intelligence/runtime-meta.ts',
  )
  assert.match(intelligenceMeta, /intelligence-runtime-complete/)
  assert.doesNotMatch(intelligenceMeta, /product-flow/)

  const ciMeta = read('consumer_integration/runtime-meta.ts')
  assert.match(ciMeta, /consumer-integration-complete/)
  assert.doesNotMatch(ciMeta, /product-flow/)

  const acquisitionMeta = read(
    'knowledge_layer/acquisition/runtime-meta.ts',
  )
  assert.match(acquisitionMeta, /acquisition-runtime-complete/)
  assert.doesNotMatch(acquisitionMeta, /product-flow/)

  const pubMeta = read(
    'knowledge_layer/product_publication/runtime-meta.ts',
  )
  assert.match(pubMeta, /product-publication-runtime-complete/)
  assert.doesNotMatch(pubMeta, /pipeline-event-contracts/)
  assert.doesNotMatch(pubMeta, /pipeline-projection-runtime/)
  assert.doesNotMatch(pubMeta, /product-flow-complete/)

  const publicBarrel = stripComments(read('knowledge_layer/index.ts'))
  assert.doesNotMatch(publicBarrel, /from\s+['"]\.\/product_flow/)
  assert.doesNotMatch(
    publicBarrel,
    /\b(createProductFlow|PRODUCT_FLOW|PRODUCT_FLOW_META)\b/,
  )
  assert.doesNotMatch(
    publicBarrel,
    /\b(createIntelligenceRuntime|createSearchRuntime|createConsumerIntegrationRuntime|createLearningEngine|createAcquisitionRuntime|createProductPublicationRuntime)\b/,
  )

  const eslint = read('eslint.config.mjs')
  assert.match(
    eslint,
    /['"]product_flow['"]/,
    'ESLint klInternalSegments deve incluir product_flow',
  )
  assert.match(
    eslint,
    /product_flow\/\*\*/,
    'ESLint deve isentar product_flow para porta @/learning_engine',
  )

  console.log(
    'ok — Foundation + Search + Intelligence + CI + Acquisition + PUB + KS barrel preservados',
  )

  console.log(
    'ok — kl-product-flow-boundary (AT-USER-00) — Product Flow composition boundary · PR-USER-08',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
