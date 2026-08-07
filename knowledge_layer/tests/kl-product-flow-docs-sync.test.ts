/**
 * PR-USER-08 — Final Cleanup & Documentation Sync.
 * AT-USER-06 — Product Flow Docs Sync.
 *
 * Confirma o encerramento oficial do Product Flow (composição) sem alterar comportamento:
 * - PRODUCT_FLOW_META.status = product-flow-complete
 * - Foundation permanece foundation-runtime-complete
 * - Search permanece search-runtime-complete
 * - Intelligence permanece intelligence-runtime-complete
 * - Consumer Integration permanece consumer-integration-complete
 * - Acquisition permanece acquisition-runtime-complete
 * - Product Publication permanece product-publication-runtime-complete
 * - AC-USER-01…08 rastreáveis / fechados
 * - Checklist PR-USER-01…08
 * - docs Sprint USER + README + Epic Plan sincronizados
 * - createProductFlow NÃO vaza no barrel KS / createKnowledgeServices
 *
 * Executar: npm run test:kl-product-flow-docs
 * Suite Product Flow: npm run test:kl-product-flow
 * Suite completa: npm run test:kl
 */
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { createKnowledgeServices, KL_PUBLIC_CONTRACTS } from '@/knowledge_layer'

import {
  KL_PRODUCT_FLOW_CONTRACTS,
  KL_PRODUCT_FLOW_FACTORIES,
  KL_PRODUCT_FLOW_INTERNAL,
  KL_PRODUCT_FLOW_SERVICES,
  KL_PRODUCT_FLOW_TYPES,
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

async function run() {
  // ═══════════════════════════════════════════════════════════════════════════
  // Identidade PR-USER-08 / product-flow-complete
  // ═══════════════════════════════════════════════════════════════════════════
  assert.equal(PRODUCT_FLOW_META.phase, 'PR-USER-08')
  assert.equal(PRODUCT_FLOW_META.status, 'product-flow-complete')
  assert.equal(PRODUCT_FLOW.pr, 'PR-USER-08')
  assert.equal(PRODUCT_FLOW.status, 'product-flow-complete')
  assert.equal(PRODUCT_FLOW.sprint, 5)
  assert.equal(PRODUCT_FLOW_META.wired, true)
  assert.equal(PRODUCT_FLOW_META.projection, true)
  assert.equal(PRODUCT_FLOW_META.events, true)
  assert.equal(PRODUCT_FLOW_META.learningRefresh, true)
  assert.equal(PRODUCT_FLOW_META.consumerRefresh, true)
  assert.equal(PRODUCT_FLOW_META.execution, false)
  assert.equal(PRODUCT_FLOW_META.eventBus, false)
  assert.equal(PRODUCT_FLOW_META.ui, false)
  assert.equal(PRODUCT_FLOW_META.composition, 'product-flow')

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
  assert.equal(KL_PRODUCT_FLOW_SERVICES.status, 'product-flow-complete')
  assert.equal(KL_PRODUCT_FLOW_FACTORIES.phase, 'PR-USER-08')
  assert.equal(KL_PRODUCT_FLOW_FACTORIES.status, 'product-flow-complete')
  assert.equal(KL_PRODUCT_FLOW_TYPES.phase, 'PR-USER-08')
  assert.equal(KL_PRODUCT_FLOW_INTERNAL.phase, 'PR-USER-08')
  assert.equal(KL_PRODUCT_FLOW_CONTRACTS.phase, 'PR-USER-08')
  assert.equal(KL_PRODUCT_FLOW_FACTORIES.composesOnly, true)

  assert.equal(KL_PUBLIC_CONTRACTS.exposesEmbedding, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesSearchIndex, false)
  console.log(
    'ok — AT-USER-06: identidade PR-USER-08 / product-flow-complete',
  )

  // ═══════════════════════════════════════════════════════════════════════════
  // Superfície pública estável (Product Flow NÃO no barrel KS)
  // ═══════════════════════════════════════════════════════════════════════════
  const publicBarrel = stripComments(read('knowledge_layer/index.ts'))
  assert.doesNotMatch(publicBarrel, /from\s+['"]\.\/product_flow/)
  assert.doesNotMatch(
    publicBarrel,
    /\b(createProductFlow|PRODUCT_FLOW|PRODUCT_FLOW_META)\b/,
  )

  const factorySrc = stripComments(
    read('knowledge_layer/factories/create-knowledge-services.ts'),
  )
  assert.doesNotMatch(factorySrc, /\bcreateProductFlow\b/)
  assert.doesNotMatch(factorySrc, /from\s+['"][^'"]*product_flow[^'"]*['"]/)

  const kl = createKnowledgeServices()
  const status = kl.getRuntimeStatus()
  assert.equal(status.publicDoor, 'knowledge-services')
  assert.equal(status.productPublicationRuntime, true)
  assert.equal(status.acquisitionRuntime, true)
  assert.ok(kl.productPublication)
  assert.equal(
    'productFlow' in kl,
    false,
    'kl.productFlow não deve existir na porta pública',
  )

  // composição ainda funciona via factory interna (não pública)
  const { createLearningEngine } = await import('@/learning_engine')
  const flow = createProductFlow({
    knowledgeServices: kl,
    learningEngine: createLearningEngine(),
  })
  assert.ok(flow.pipelineProjection)
  assert.ok(flow.pipelineEventContracts)
  assert.ok(flow.learningRefreshOrchestration)
  assert.ok(flow.consumerRefreshComposition)
  assert.equal(flow.productFlow.getMetadata().status, 'product-flow-complete')
  console.log(
    'ok — AT-USER-06: superfície pública estável; zero mudança funcional',
  )

  // ═══════════════════════════════════════════════════════════════════════════
  // Docs Sprint USER sincronizados
  // ═══════════════════════════════════════════════════════════════════════════
  const docs = [
    'implementation/product_flow/PR_USER_08_FINAL_CLEANUP.md',
    'implementation/product_flow/SPRINT_USER_ACCEPTANCE.md',
    'implementation/product_flow/SPRINT_USER_CONFORMITY_MATRIX.md',
    'implementation/product_flow/AV_USER_02_PREPARATION.md',
    'implementation/product_flow/PRODUCT_03_IMPLEMENTATION_PLAN.md',
    'implementation/product_flow/PR_USER_07_ARCHITECTURE_TESTS_CLEANUP.md',
    'knowledge_layer/README.md',
    'knowledge_layer/product_flow/runtime-meta.ts',
    'knowledge_layer/product_flow/REAL_USER_PIPELINE_ARCHITECTURE.md',
  ] as const

  for (const doc of docs) {
    assert.equal(existsSync(join(root, doc)), true, `doc ausente: ${doc}`)
  }

  const pr08 = read('implementation/product_flow/PR_USER_08_FINAL_CLEANUP.md')
  assert.match(pr08, /Status.*Implementado|Concluído/i)
  assert.match(pr08, /product-flow-complete/)
  assert.match(pr08, /AT-USER-06/)
  assert.match(pr08, /AV-USER-02/)
  assert.match(pr08, /AC-USER-01/)

  const acceptance = read(
    'implementation/product_flow/SPRINT_USER_ACCEPTANCE.md',
  )
  assert.match(acceptance, /PR-USER-08/)
  assert.match(acceptance, /product-flow-complete/)
  assert.match(acceptance, /AT-USER-06/)
  assert.match(acceptance, /AC-USER-01/)
  assert.match(acceptance, /AC-USER-08/)
  assert.match(acceptance, /\*\*AC-USER-01\*\*.*✅|AC-USER-01.*✅/)
  assert.match(acceptance, /\*\*AC-USER-08\*\*.*✅|AC-USER-08.*✅/)
  assert.match(acceptance, /PR-USER-08.*✅|✅.*PR-USER-08/)
  for (let i = 1; i <= 8; i += 1) {
    const id = `AC-USER-0${i}`
    assert.match(acceptance, new RegExp(id), `acceptance ausente: ${id}`)
    assert.match(
      acceptance,
      new RegExp(`${id}.*✅|\\*\\*${id}\\*\\*.*✅`),
      `${id} não fechado`,
    )
  }
  for (let i = 1; i <= 8; i += 1) {
    const id = `PR-USER-0${i}`
    assert.match(
      acceptance,
      new RegExp(`${id}.*✅|✅.*${id}`),
      `checklist ausente/aberto: ${id}`,
    )
  }

  const matrix = read(
    'implementation/product_flow/SPRINT_USER_CONFORMITY_MATRIX.md',
  )
  assert.match(matrix, /PR-USER-08/)
  assert.match(matrix, /product-flow-complete/)
  assert.match(matrix, /AT-USER-06/)
  assert.match(matrix, /AV-USER-01/)
  assert.match(matrix, /AV-USER-02/)

  const avPrep = read(
    'implementation/product_flow/AV_USER_02_PREPARATION.md',
  )
  assert.match(avPrep, /PR-USER-08/)
  assert.match(avPrep, /product-flow-complete/)
  assert.match(avPrep, /AT-USER-06/)
  assert.match(avPrep, /AV-USER-02/)
  assert.match(avPrep, /pode ser executado|Pronto para execução|apta/i)

  const readme = read('knowledge_layer/README.md')
  assert.match(readme, /PR-USER-08/)
  assert.match(readme, /product-flow-complete/)
  assert.match(readme, /AT-USER-06/)

  const epic = read(
    'implementation/product_flow/PRODUCT_03_IMPLEMENTATION_PLAN.md',
  )
  assert.match(epic, /PR-USER-08/)
  assert.match(epic, /product-flow-complete/)
  assert.match(epic, /SPRINT_USER_ACCEPTANCE/)
  assert.match(epic, /AT-USER-06/)
  assert.match(
    epic,
    /Implementad[oa].*product-flow-complete|✅.*PR-USER-08|✅ `product-flow-complete`/,
  )

  const runtimeMetaSrc = read('knowledge_layer/product_flow/runtime-meta.ts')
  assert.match(runtimeMetaSrc, /product-flow-complete/)
  assert.match(runtimeMetaSrc, /foundation-runtime-complete/)
  assert.match(runtimeMetaSrc, /search-runtime-complete/)
  assert.match(runtimeMetaSrc, /intelligence-runtime-complete/)
  assert.match(runtimeMetaSrc, /consumer-integration-complete/)
  assert.match(runtimeMetaSrc, /acquisition-runtime-complete/)
  assert.match(runtimeMetaSrc, /product-publication-runtime-complete/)
  assert.doesNotMatch(
    runtimeMetaSrc,
    /product-flow-architecture-tests-cleanup/,
  )
  assert.doesNotMatch(runtimeMetaSrc, /reservado a PR-USER-08/)

  assert.match(
    read('knowledge_layer/services/runtime-meta.ts'),
    /foundation-runtime-complete/,
  )
  assert.doesNotMatch(
    read('knowledge_layer/services/runtime-meta.ts'),
    /product-flow-complete/,
  )
  assert.match(
    read('knowledge_layer/search/runtime-meta.ts'),
    /search-runtime-complete/,
  )
  assert.doesNotMatch(
    read('knowledge_layer/search/runtime-meta.ts'),
    /product-flow-complete/,
  )
  assert.match(
    read('knowledge_layer/intelligence/runtime-meta.ts'),
    /intelligence-runtime-complete/,
  )
  assert.doesNotMatch(
    read('knowledge_layer/intelligence/runtime-meta.ts'),
    /product-flow-complete/,
  )
  assert.match(
    read('knowledge_layer/acquisition/runtime-meta.ts'),
    /acquisition-runtime-complete/,
  )
  assert.doesNotMatch(
    read('knowledge_layer/acquisition/runtime-meta.ts'),
    /product-flow-complete/,
  )
  assert.match(
    read('knowledge_layer/product_publication/runtime-meta.ts'),
    /product-publication-runtime-complete/,
  )
  assert.doesNotMatch(
    read('knowledge_layer/product_publication/runtime-meta.ts'),
    /product-flow-complete/,
  )

  const user01 = read(
    'knowledge_layer/product_flow/REAL_USER_PIPELINE_ARCHITECTURE.md',
  )
  assert.match(user01, /PR-USER-08/)
  assert.match(user01, /product-flow-complete/)
  console.log('ok — AT-USER-06: docs Sprint USER sincronizados')

  // ═══════════════════════════════════════════════════════════════════════════
  // Registry AT-USER-06 + suite
  // ═══════════════════════════════════════════════════════════════════════════
  const packageJson = read('package.json')
  const suite = read('knowledge_layer/tests/kl-suite.ts')
  const userSuite = read('knowledge_layer/tests/kl-product-flow-suite.ts')
  assert.match(packageJson, /"test:kl-product-flow-docs"/)
  assert.match(packageJson, /"test:kl-product-flow"/)
  assert.match(packageJson, /"test:kl"/)
  assert.match(suite, /AT-USER-06/)
  assert.match(suite, /kl-product-flow-docs-sync\.test\.ts/)
  assert.match(userSuite, /AT-USER-06/)
  assert.match(userSuite, /kl-product-flow-docs-sync\.test\.ts/)
  console.log('ok — AT-USER-06: registry e suite registrados')

  console.log(
    'ok — kl-product-flow-docs-sync (PR-USER-08) — AT-USER-06 Product Flow Docs Sync',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
