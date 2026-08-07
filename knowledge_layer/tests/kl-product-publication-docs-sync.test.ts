/**
 * PR-PUB-13 — Final Cleanup & Runtime Completion.
 * AT-PUB-11 — Product Publication Docs Sync.
 *
 * Confirma o encerramento oficial do Product Publication Runtime sem alterar comportamento:
 * - PRODUCT_PUBLICATION_RUNTIME_META.status = product-publication-runtime-complete
 * - Foundation permanece foundation-runtime-complete
 * - Search permanece search-runtime-complete
 * - Intelligence permanece intelligence-runtime-complete
 * - Consumer Integration permanece consumer-integration-complete
 * - Acquisition permanece acquisition-runtime-complete
 * - AC-PUB-* rastreáveis / fechados (incl. AC-PUB-S7-35…44)
 * - docs Sprint PUB + README + Epic Plan sincronizados
 *
 * Executar: npm run test:kl-product-publication-docs
 * Suite Product Publication: npm run test:kl-product-publication
 * Suite completa: npm run test:kl
 */
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import {
  createKnowledgeServices,
  KL_PUBLIC_CONTRACTS,
  KNOWLEDGE_LAYER_RUNTIME,
} from '@/knowledge_layer'
import { ACQUISITION_RUNTIME_META } from '../acquisition'
import { INTELLIGENCE_RUNTIME_META } from '../intelligence'
import {
  CHANNEL_MATRIX_META,
  CONNECTOR_FRAMEWORK_STATUS,
  CONNECTOR_META,
  FORMAT_CHANNEL_STATUS,
  KL_PRODUCT_PUBLICATION_CONTRACTS,
  KL_PRODUCT_PUBLICATION_FACTORIES,
  KL_PRODUCT_PUBLICATION_INTERNAL,
  KL_PRODUCT_PUBLICATION_SERVICES,
  KL_PRODUCT_PUBLICATION_TYPES,
  PRODUCT_PUBLICATION_RUNTIME,
  PRODUCT_PUBLICATION_RUNTIME_META,
  createProductPublicationRuntime,
} from '../product_publication'
import { SEARCH_RUNTIME_META } from '../search'

const root = join(process.cwd())

function read(rel: string) {
  return readFileSync(join(root, rel), 'utf8')
}

async function run() {
  // ═══════════════════════════════════════════════════════════════════════════
  // Identidade PR-PUB-13 / product-publication-runtime-complete
  // ═══════════════════════════════════════════════════════════════════════════
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.phase, 'PR-PUB-13')
  assert.equal(
    PRODUCT_PUBLICATION_RUNTIME_META.status,
    'product-publication-runtime-complete',
  )
  assert.equal(PRODUCT_PUBLICATION_RUNTIME.pr, 'PR-PUB-13')
  assert.equal(
    PRODUCT_PUBLICATION_RUNTIME.status,
    'product-publication-runtime-complete',
  )
  assert.equal(PRODUCT_PUBLICATION_RUNTIME.sprint, 2)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.wired, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.knowledgeServices, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.publicApi, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.library, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.import, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.monitoring, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.publication, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.history, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.monitoringSurface, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.connectorFramework, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.channelMatrix, true)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.upload, false)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.ocr, false)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.processing, false)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.storage, false)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.ui, false)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.learningEngine, false)
  assert.equal(PRODUCT_PUBLICATION_RUNTIME_META.mentorAi, false)

  assert.equal(
    PRODUCT_PUBLICATION_RUNTIME_META.foundation,
    'foundation-runtime-complete',
  )
  assert.equal(
    PRODUCT_PUBLICATION_RUNTIME_META.search,
    'search-runtime-complete',
  )
  assert.equal(
    PRODUCT_PUBLICATION_RUNTIME_META.intelligence,
    'intelligence-runtime-complete',
  )
  assert.equal(
    PRODUCT_PUBLICATION_RUNTIME_META.consumerIntegration,
    'consumer-integration-complete',
  )
  assert.equal(
    PRODUCT_PUBLICATION_RUNTIME_META.acquisition,
    'acquisition-runtime-complete',
  )

  assert.equal(KL_PRODUCT_PUBLICATION_SERVICES.phase, 'PR-PUB-13')
  assert.equal(
    KL_PRODUCT_PUBLICATION_SERVICES.status,
    'product-publication-runtime-complete',
  )
  assert.equal(KL_PRODUCT_PUBLICATION_FACTORIES.phase, 'PR-PUB-13')
  assert.equal(
    KL_PRODUCT_PUBLICATION_FACTORIES.status,
    'product-publication-runtime-complete',
  )
  assert.equal(KL_PRODUCT_PUBLICATION_TYPES.phase, 'PR-PUB-13')
  assert.equal(KL_PRODUCT_PUBLICATION_INTERNAL.phase, 'PR-PUB-13')
  assert.equal(KL_PRODUCT_PUBLICATION_CONTRACTS.phase, 'PR-PUB-13')
  assert.equal(KL_PRODUCT_PUBLICATION_FACTORIES.composesOnly, true)
  assert.equal(FORMAT_CHANNEL_STATUS, 'product-publication-runtime-complete')
  assert.equal(
    CONNECTOR_FRAMEWORK_STATUS,
    'product-publication-runtime-complete',
  )
  assert.equal(CHANNEL_MATRIX_META.phase, 'PR-PUB-13')
  assert.equal(CONNECTOR_META.phase, 'PR-PUB-13')

  assert.equal(KNOWLEDGE_LAYER_RUNTIME.status, 'foundation-runtime-complete')
  assert.equal(KNOWLEDGE_LAYER_RUNTIME.productPublicationExtension, 'PR-PUB-13')
  assert.equal(KNOWLEDGE_LAYER_RUNTIME.productPublicationRuntime, true)
  assert.equal(SEARCH_RUNTIME_META.status, 'search-runtime-complete')
  assert.equal(
    INTELLIGENCE_RUNTIME_META.status,
    'intelligence-runtime-complete',
  )
  assert.equal(ACQUISITION_RUNTIME_META.status, 'acquisition-runtime-complete')
  assert.equal(
    KL_PUBLIC_CONTRACTS.exposesProductPublicationRuntimeFactory,
    false,
  )
  assert.equal(KL_PUBLIC_CONTRACTS.exposesEmbedding, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesSearchIndex, false)
  console.log(
    'ok — AT-PUB-11: identidade PR-PUB-13 / product-publication-runtime-complete',
  )

  // ═══════════════════════════════════════════════════════════════════════════
  // Superfície pública estável (sem mudança funcional)
  // ═══════════════════════════════════════════════════════════════════════════
  const kl = createKnowledgeServices()
  const status = kl.getRuntimeStatus()
  assert.equal(status.publicDoor, 'knowledge-services')
  assert.equal(status.productPublicationRuntime, true)
  assert.equal(status.acquisitionRuntime, true)
  assert.equal(status.searchRuntime, true)
  assert.equal(status.intelligenceRuntime, true)
  assert.equal(status.assetOnSurface, false)
  assert.ok(kl.productPublication)
  assert.equal(typeof kl.productPublication.library.createLibrary, 'function')
  assert.equal(typeof kl.productPublication.import.createImport, 'function')
  assert.equal(typeof kl.productPublication.publication.publish, 'function')
  assert.equal(typeof kl.productPublication.history.recordHistory, 'function')
  assert.equal(
    typeof kl.productPublication.monitoringSurface.resolveMonitoring,
    'function',
  )
  assert.equal(
    typeof kl.productPublication.connectors.listConnectors,
    'function',
  )
  assert.equal(
    typeof kl.productPublication.channelMatrix.resolveChannel,
    'function',
  )

  const runtime = createProductPublicationRuntime()
  assert.ok(runtime.library)
  assert.ok(runtime.import)
  assert.ok(runtime.monitoring)
  assert.ok(runtime.publication)
  assert.ok(runtime.history)
  assert.ok(runtime.monitoringSurface)
  assert.ok(runtime.connectors)
  assert.ok(runtime.channelMatrix)
  console.log(
    'ok — AT-PUB-11: superfície pública estável; zero mudança funcional',
  )

  // ═══════════════════════════════════════════════════════════════════════════
  // Docs Sprint PUB sincronizados
  // ═══════════════════════════════════════════════════════════════════════════
  const docs = [
    'implementation/product_publication/PR_PUB_13_FINAL_CLEANUP.md',
    'implementation/product_publication/SPRINT_PUB_ACCEPTANCE.md',
    'implementation/product_publication/SPRINT_PUB_CONFORMITY_MATRIX.md',
    'implementation/product_publication/AV_PUB_02_PREPARATION.md',
    'implementation/product_publication/PRODUCT_IMPLEMENTATION_02_EPIC_PLAN.md',
    'implementation/product_publication/PR_PUB_12_ARCHITECTURE_TESTS_CLEANUP.md',
    'knowledge_layer/README.md',
    'knowledge_layer/product_publication/runtime-meta.ts',
  ] as const

  for (const doc of docs) {
    assert.equal(existsSync(join(root, doc)), true, `doc ausente: ${doc}`)
  }

  const pr13 = read(
    'implementation/product_publication/PR_PUB_13_FINAL_CLEANUP.md',
  )
  assert.match(pr13, /Status.*Implementado|Concluído/i)
  assert.match(pr13, /product-publication-runtime-complete/)
  assert.match(pr13, /AT-PUB-11/)
  assert.match(pr13, /AV-PUB-02/)

  const acceptance = read(
    'implementation/product_publication/SPRINT_PUB_ACCEPTANCE.md',
  )
  assert.match(acceptance, /PR-PUB-13/)
  assert.match(acceptance, /product-publication-runtime-complete/)
  assert.match(acceptance, /AC-PUB-S7-35/)
  assert.match(acceptance, /AC-PUB-S7-44/)
  assert.match(acceptance, /AT-PUB-11/)
  assert.doesNotMatch(acceptance, /AC-PUB-S7-44.*⏳/)
  assert.match(acceptance, /\*\*AC-PUB-S7-44\*\*.*✅/)
  assert.match(acceptance, /PR-PUB-13.*✅|✅.*PR-PUB-13/)

  for (let i = 35; i <= 44; i += 1) {
    const id = `AC-PUB-S7-${i}`
    assert.match(acceptance, new RegExp(id), `acceptance ausente: ${id}`)
  }

  const matrix = read(
    'implementation/product_publication/SPRINT_PUB_CONFORMITY_MATRIX.md',
  )
  assert.match(matrix, /PR-PUB-13/)
  assert.match(matrix, /product-publication-runtime-complete/)
  assert.match(matrix, /AT-PUB-11/)
  assert.match(matrix, /AV-PUB-01/)

  const avPrep = read(
    'implementation/product_publication/AV_PUB_02_PREPARATION.md',
  )
  assert.match(avPrep, /PR-PUB-13/)
  assert.match(avPrep, /product-publication-runtime-complete/)
  assert.match(avPrep, /AT-PUB-11/)
  assert.match(avPrep, /AV-PUB-02/)
  assert.match(avPrep, /pode ser executado|Pronto para execução|apta/i)

  const readme = read('knowledge_layer/README.md')
  assert.match(readme, /PR-PUB-13/)
  assert.match(readme, /product-publication-runtime-complete/)
  assert.match(readme, /AT-PUB-11/)

  const epic = read(
    'implementation/product_publication/PRODUCT_IMPLEMENTATION_02_EPIC_PLAN.md',
  )
  assert.match(epic, /PR-PUB-13/)
  assert.match(epic, /product-publication-runtime-complete/)
  assert.match(epic, /SPRINT_PUB_ACCEPTANCE/)
  assert.match(epic, /AT-PUB-11/)
  assert.match(
    epic,
    /Implementad[oa].*product-publication-runtime-complete|✅.*PR-PUB-13|✅ `product-publication-runtime-complete`/,
  )

  const runtimeMetaSrc = read(
    'knowledge_layer/product_publication/runtime-meta.ts',
  )
  assert.match(runtimeMetaSrc, /product-publication-runtime-complete/)
  assert.match(runtimeMetaSrc, /foundation-runtime-complete/)
  assert.match(runtimeMetaSrc, /search-runtime-complete/)
  assert.match(runtimeMetaSrc, /intelligence-runtime-complete/)
  assert.match(runtimeMetaSrc, /consumer-integration-complete/)
  assert.match(runtimeMetaSrc, /acquisition-runtime-complete/)
  assert.doesNotMatch(
    runtimeMetaSrc,
    /product-publication-architecture-tests-cleanup/,
  )
  assert.doesNotMatch(runtimeMetaSrc, /reservado a PR-PUB-13/)

  const foundationMeta = read('knowledge_layer/services/runtime-meta.ts')
  assert.match(foundationMeta, /foundation-runtime-complete/)
  assert.doesNotMatch(foundationMeta, /product-publication-runtime-complete/)

  const searchMeta = read('knowledge_layer/search/runtime-meta.ts')
  assert.match(searchMeta, /search-runtime-complete/)
  assert.doesNotMatch(searchMeta, /product-publication-runtime-complete/)

  const intelligenceMeta = read('knowledge_layer/intelligence/runtime-meta.ts')
  assert.match(intelligenceMeta, /intelligence-runtime-complete/)
  assert.doesNotMatch(intelligenceMeta, /product-publication-runtime-complete/)

  const acquisitionMeta = read('knowledge_layer/acquisition/runtime-meta.ts')
  assert.match(acquisitionMeta, /acquisition-runtime-complete/)
  assert.doesNotMatch(acquisitionMeta, /product-publication-runtime-complete/)
  console.log('ok — AT-PUB-11: docs Sprint PUB sincronizados')

  // ═══════════════════════════════════════════════════════════════════════════
  // Registry AT-PUB-11 + suite
  // ═══════════════════════════════════════════════════════════════════════════
  const packageJson = read('package.json')
  const suite = read('knowledge_layer/tests/kl-suite.ts')
  const pubSuite = read('knowledge_layer/tests/kl-product-publication-suite.ts')
  assert.match(packageJson, /"test:kl-product-publication-docs"/)
  assert.match(packageJson, /"test:kl-product-publication"/)
  assert.match(packageJson, /"test:kl"/)
  assert.match(suite, /AT-PUB-11/)
  assert.match(suite, /kl-product-publication-docs-sync\.test\.ts/)
  assert.match(pubSuite, /AT-PUB-11/)
  assert.match(pubSuite, /kl-product-publication-docs-sync\.test\.ts/)
  console.log('ok — AT-PUB-11: registry e suite registrados')

  console.log(
    'ok — kl-product-publication-docs-sync (PR-PUB-13) — AT-PUB-11 Product Publication Docs Sync',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
