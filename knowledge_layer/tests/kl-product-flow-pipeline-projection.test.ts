/**
 * PR-USER-03 — End-to-End Pipeline Projection (AT-USER-01).
 *
 * Valida projeção canônica `requested`…`consumed`:
 * · pipeline completo e ordem canônica
 * · estágios obrigatórios
 * · ausência de execução / persistência
 * · somente portas públicas (KS + LE)
 *
 * Executar: npm run test:kl-product-flow-projection
 * Suite: npm run test:kl
 */
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

import { createKnowledgeServices } from '@/knowledge_layer'
import { createLearningEngine } from '@/learning_engine'

import {
  PIPELINE_STAGE_ORDER,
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

const NEED = {
  intent: 'project-e2e-pipeline',
  scope: { workspace_id: 'w', user_id: null, scope: null },
  correlation_ref: null,
}

const CANONICAL = [
  'requested',
  'created',
  'accepted',
  'validated',
  'normalized',
  'extracted',
  'prepared',
  'published',
  'indexed',
  'interpreted',
  'recommended',
  'available_for_learning',
  'consumed',
] as const

const EXECUTION_CALLS =
  /\b(fulfillDashboard|fulfillStudySession|fulfillCoach|fulfillReview|fulfillPractice|fulfillMentor|createJob|registerSource|validate|normalize|extract|preparePublication|search\(|retrieve\(|assembleContext|interpret\(|recommend\()\s*\(/

const PERSISTENCE =
  /\b(createClient\(|\.from\(['"`]|insert\s+into|update\s+\w+\s+set|delete\s+from|create\s+table)\b/i

async function run() {
  // -- Metadata --------------------------------------------------------------
  assert.equal(PRODUCT_FLOW_META.status, 'product-flow-complete')
  assert.equal(PRODUCT_FLOW_META.phase, 'PR-USER-08')
  assert.equal(PRODUCT_FLOW_META.projection, true)
  assert.equal(PRODUCT_FLOW_META.execution, false)
  assert.equal(PRODUCT_FLOW_META.events, true)
  assert.equal(PRODUCT_FLOW_META.learningRefresh, true)
  assert.equal(PRODUCT_FLOW_META.consumerRefresh, true)
  assert.equal(PRODUCT_FLOW_META.ui, false)
  assert.equal(PRODUCT_FLOW_META.wired, true)
  assert.equal(PRODUCT_FLOW_META.persistence, false)
  assert.equal(PRODUCT_FLOW_META.eventBus, false)
  assert.equal(PRODUCT_FLOW.pr, 'PR-USER-08')
  assert.equal(PRODUCT_FLOW.sprint, 5)
  assert.deepEqual([...PIPELINE_STAGE_ORDER], [...CANONICAL])
  assert.equal(PIPELINE_STAGE_ORDER.length, 13)
  console.log(
    'ok — metadata product-flow-complete (PR-USER-08); projeção preservada',
  )

  // -- Artefatos -------------------------------------------------------------
  for (const rel of [
    'knowledge_layer/product_flow/ports/pipeline-projection.port.ts',
    'knowledge_layer/product_flow/ports/pipeline-projection-read.port.ts',
    'knowledge_layer/product_flow/services/pipeline-projection.service.ts',
    'knowledge_layer/product_flow/services/pipeline-projection-catalog.ts',
    'implementation/product_flow/PR_USER_03_PIPELINE_PROJECTION.md',
  ]) {
    assert.equal(existsSync(join(root, rel)), true, `ausente: ${rel}`)
  }
  console.log('ok — artefatos PR-USER-03 presentes')

  // -- Composição live -------------------------------------------------------
  const ks = createKnowledgeServices()
  const le = createLearningEngine()
  const flow = createProductFlow({
    knowledgeServices: ks,
    learningEngine: le,
  })

  assert.ok(flow.pipelineProjection, 'pipelineProjection composto')
  assert.ok(flow.knowledgePipeline, 'knowledgePipeline reutilizado')
  assert.ok(flow.learningRefresh, 'learningRefresh reutilizado')

  const built = await flow.pipelineProjection.buildPipeline(NEED)
  const resolved = await flow.pipelineProjection.resolvePipeline(NEED)
  const view = await flow.pipelineProjection.buildPipelineView(NEED)

  for (const proj of [built, resolved, view]) {
    assert.equal(proj.projection, true)
    assert.equal(proj.execution, false)
    assert.equal(proj.persistence, false)
    assert.equal(proj.events, true)
    assert.equal(proj.ui, false)
    assert.equal(proj.order_valid, true)
    assert.equal(proj.stages.length, 13)
    assert.equal(proj.summary.mandatory_stages_present, true)
    assert.equal(proj.summary.public_ports_only, true)
    assert.equal(proj.summary.events, true)
    assert.equal(proj.status.status, 'product-flow-complete')
    assert.equal(proj.status.phase, 'PR-USER-08')
    assert.equal(proj.status.projection, true)
    assert.equal(proj.status.execution, false)
    assert.equal(proj.status.events, true)
    assert.equal(proj.status.learningRefresh, true)
    assert.deepEqual(
      proj.stages.map((s) => s.stage),
      [...CANONICAL],
    )
    for (let i = 0; i < proj.stages.length; i++) {
      const stage = proj.stages[i]!
      assert.equal(stage.order, i)
      assert.equal(stage.projected, true)
      assert.equal(stage.executable, false)
      assert.equal(stage.completed, false)
      assert.equal(stage.pending, true)
      assert.equal(stage.contract_ready, true)
      assert.ok(
        stage.public_port === '@/knowledge_layer' ||
          stage.public_port === '@/learning_engine',
      )
    }
    assert.equal(proj.current_stage, 'requested')
    assert.deepEqual(proj.completed_stages, [])
    assert.deepEqual(proj.pending_stages, [...CANONICAL])
    assert.equal(proj.progress.completed_count, 0)
    assert.equal(proj.progress.pending_count, 13)
    assert.equal(proj.progress.percent, 0)
    assert.equal(proj.progress.execution, false)
  }

  const current = await flow.pipelineProjection.resolveCurrentStage(NEED)
  assert.equal(current.stage, 'requested')
  assert.equal(current.executable, false)

  const completed = await flow.pipelineProjection.resolveCompletedStages(NEED)
  assert.equal(completed.length, 0)

  const pending = await flow.pipelineProjection.resolvePendingStages(NEED)
  assert.equal(pending.length, 13)
  assert.equal(pending[0]?.stage, 'requested')
  assert.equal(pending[12]?.stage, 'consumed')

  console.log('ok — pipeline completo · ordem canônica · estágios obrigatórios')

  // -- Ausência de execução / persistência -----------------------------------
  const projectionFiles = listTsFiles(
    'knowledge_layer/product_flow/services',
  ).filter((f) => f.includes('pipeline-projection'))
  assert.ok(projectionFiles.length >= 2)
  for (const file of projectionFiles) {
    const code = stripComments(read(file))
    assert.doesNotMatch(
      code,
      EXECUTION_CALLS,
      `projeção sem execução funcional: ${file}`,
    )
    assert.doesNotMatch(
      code,
      PERSISTENCE,
      `projeção sem persistência: ${file}`,
    )
    assert.doesNotMatch(
      code,
      /\b(EventBus|eventBus|createQueue|enqueue|Worker)\b/,
      `projeção sem Event Bus/filas: ${file}`,
    )
  }

  const factorySrc = stripComments(
    read('knowledge_layer/product_flow/factories/create-product-flow.ts'),
  )
  assert.match(factorySrc, /createPipelineProjectionService/)
  assert.doesNotMatch(factorySrc, EXECUTION_CALLS)

  // Services de projeção não invocam métodos KS de execução.
  const projSrc = projectionFiles.map((f) => stripComments(read(f))).join('\n')
  assert.doesNotMatch(
    projSrc,
    /\.acquisition\.\w+\s*\(|\.productPublication\.\w+\.\w+\s*\(|\.search\.\w+\s*\(|\.intelligence\.\w+\s*\(|\.fulfill\w+\s*\(/,
    'PipelineProjection não invoca métodos funcionais KS/LE',
  )

  console.log('ok — ausência de execução · persistência · Event Bus')

  // -- Somente portas públicas -----------------------------------------------
  const projPort = read(
    'knowledge_layer/product_flow/ports/pipeline-projection.port.ts',
  )
  const projReadPort = read(
    'knowledge_layer/product_flow/ports/pipeline-projection-read.port.ts',
  )
  assert.doesNotMatch(
    projPort,
    /from\s+['"]\.\.\/(services|factories|internal)/,
  )
  assert.doesNotMatch(
    projReadPort,
    /from\s+['"]\.\.\/(services|factories|internal)/,
  )

  const factoryRaw = read(
    'knowledge_layer/product_flow/factories/create-product-flow.ts',
  )
  assert.match(factoryRaw, /from\s+['"]@\/knowledge_layer['"]/)
  assert.match(factoryRaw, /from\s+['"]@\/learning_engine['"]/)
  assert.doesNotMatch(
    factoryRaw,
    /from\s+['"]@\/knowledge_layer\/(?:acquisition|product_publication|search|intelligence)/,
  )

  const publicBarrel = stripComments(read('knowledge_layer/index.ts'))
  assert.doesNotMatch(publicBarrel, /from\s+['"]\.\/product_flow/)
  assert.doesNotMatch(
    publicBarrel,
    /\b(createProductFlow|PipelineProjectionPort|PIPELINE_STAGE_ORDER)\b/,
  )

  console.log('ok — somente portas públicas; sem leak no barrel KS')

  console.log(
    'ok — kl-product-flow-pipeline-projection (AT-USER-01) — E2E Pipeline Projection · PR-USER-08 meta',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
