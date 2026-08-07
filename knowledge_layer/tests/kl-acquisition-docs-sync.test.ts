/**
 * PR-KA-09 — Final Cleanup & Runtime Completion.
 * AT-KA-08 — Knowledge Acquisition Docs Sync.
 *
 * Confirma o encerramento oficial do Acquisition Runtime sem alterar comportamento:
 * - ACQUISITION_RUNTIME_META.status = acquisition-runtime-complete
 * - Foundation permanece foundation-runtime-complete
 * - Search permanece search-runtime-complete
 * - Intelligence permanece intelligence-runtime-complete
 * - Consumer Integration permanece consumer-integration-complete
 * - AC-KA-01…12 rastreáveis / fechados
 * - docs Sprint KA + README + Epic Plan sincronizados
 *
 * Executar: npm run test:kl-acquisition-docs
 * Suite Acquisition: npm run test:kl-acquisition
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
import {
  ACQUISITION_RUNTIME,
  ACQUISITION_RUNTIME_META,
  KL_ACQUISITION_CONTRACTS,
  KL_ACQUISITION_FACTORIES,
  KL_ACQUISITION_INTERNAL,
  KL_ACQUISITION_SERVICES,
  KL_ACQUISITION_TYPES,
  KNOWLEDGE_ACQUISITION_RUNTIME,
  createAcquisitionRuntime,
} from '../acquisition'
import { INTELLIGENCE_RUNTIME_META } from '../intelligence'
import { SEARCH_RUNTIME_META } from '../search'

const root = join(process.cwd())

function read(rel: string) {
  return readFileSync(join(root, rel), 'utf8')
}

async function run() {
  // ═══════════════════════════════════════════════════════════════════════════
  // Identidade PR-KA-09 / acquisition-runtime-complete
  // ═══════════════════════════════════════════════════════════════════════════
  assert.equal(ACQUISITION_RUNTIME_META.phase, 'PR-KA-09')
  assert.equal(
    ACQUISITION_RUNTIME_META.status,
    'acquisition-runtime-complete',
  )
  assert.equal(ACQUISITION_RUNTIME.pr, 'PR-KA-09')
  assert.equal(KNOWLEDGE_ACQUISITION_RUNTIME.pr, 'PR-KA-09')
  assert.equal(
    KNOWLEDGE_ACQUISITION_RUNTIME.status,
    'acquisition-runtime-complete',
  )
  assert.equal(KNOWLEDGE_ACQUISITION_RUNTIME.sprint, 2)
  assert.equal(ACQUISITION_RUNTIME_META.wired, true)
  assert.equal(ACQUISITION_RUNTIME_META.knowledgeServices, true)
  assert.equal(ACQUISITION_RUNTIME_META.publicApi, true)
  assert.equal(ACQUISITION_RUNTIME_META.validation, true)
  assert.equal(ACQUISITION_RUNTIME_META.normalization, true)
  assert.equal(ACQUISITION_RUNTIME_META.extraction, true)
  assert.equal(ACQUISITION_RUNTIME_META.publicationPreparation, true)
  assert.equal(ACQUISITION_RUNTIME_META.publication, false)
  assert.equal(ACQUISITION_RUNTIME_META.upload, false)
  assert.equal(ACQUISITION_RUNTIME_META.ocr, false)
  assert.equal(ACQUISITION_RUNTIME_META.processing, false)
  assert.equal(ACQUISITION_RUNTIME_META.persistence, false)
  assert.equal(ACQUISITION_RUNTIME_META.learningEngine, false)
  assert.equal(ACQUISITION_RUNTIME_META.mentorAi, false)

  assert.equal(
    ACQUISITION_RUNTIME_META.foundation,
    'foundation-runtime-complete',
  )
  assert.equal(ACQUISITION_RUNTIME_META.search, 'search-runtime-complete')
  assert.equal(
    ACQUISITION_RUNTIME_META.intelligence,
    'intelligence-runtime-complete',
  )
  assert.equal(
    ACQUISITION_RUNTIME_META.consumerIntegration,
    'consumer-integration-complete',
  )

  assert.equal(KL_ACQUISITION_SERVICES.phase, 'PR-KA-09')
  assert.equal(KL_ACQUISITION_SERVICES.status, 'acquisition-runtime-complete')
  assert.equal(KL_ACQUISITION_FACTORIES.phase, 'PR-KA-09')
  assert.equal(KL_ACQUISITION_FACTORIES.status, 'acquisition-runtime-complete')
  assert.equal(KL_ACQUISITION_TYPES.phase, 'PR-KA-09')
  assert.equal(KL_ACQUISITION_INTERNAL.phase, 'PR-KA-09')
  assert.equal(KL_ACQUISITION_CONTRACTS.phase, 'PR-KA-09')
  assert.equal(KL_ACQUISITION_FACTORIES.composesOnly, true)

  assert.equal(KNOWLEDGE_LAYER_RUNTIME.status, 'foundation-runtime-complete')
  assert.equal(KNOWLEDGE_LAYER_RUNTIME.acquisitionExtension, 'PR-KA-09')
  assert.equal(KNOWLEDGE_LAYER_RUNTIME.acquisitionRuntime, true)
  assert.equal(SEARCH_RUNTIME_META.status, 'search-runtime-complete')
  assert.equal(
    INTELLIGENCE_RUNTIME_META.status,
    'intelligence-runtime-complete',
  )
  assert.equal(KL_PUBLIC_CONTRACTS.exposesAcquisitionRuntimeFactory, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesEmbedding, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesSearchIndex, false)
  console.log(
    'ok — AT-KA-08: identidade PR-KA-09 / acquisition-runtime-complete',
  )

  // ═══════════════════════════════════════════════════════════════════════════
  // Superfície pública estável (sem mudança funcional)
  // ═══════════════════════════════════════════════════════════════════════════
  const kl = createKnowledgeServices()
  const status = kl.getRuntimeStatus()
  assert.equal(status.publicDoor, 'knowledge-services')
  assert.equal(status.acquisitionRuntime, true)
  assert.equal(status.searchRuntime, true)
  assert.equal(status.intelligenceRuntime, true)
  assert.equal(status.assetOnSurface, false)
  assert.equal(typeof kl.acquisition.createJob, 'function')
  assert.equal(typeof kl.acquisition.validate, 'function')
  assert.equal(typeof kl.acquisition.normalize, 'function')
  assert.equal(typeof kl.acquisition.extract, 'function')
  assert.equal(typeof kl.acquisition.preparePublication, 'function')

  const runtime = createAcquisitionRuntime()
  assert.ok(runtime.acquisition)
  assert.ok(runtime.source)
  assert.ok(runtime.validation)
  assert.ok(runtime.normalization)
  assert.ok(runtime.extraction)
  assert.ok(runtime.publicationPreparation)
  console.log(
    'ok — AT-KA-08: superfície pública estável; zero mudança funcional',
  )

  // ═══════════════════════════════════════════════════════════════════════════
  // Docs Sprint KA sincronizados
  // ═══════════════════════════════════════════════════════════════════════════
  const docs = [
    'implementation/knowledge_acquisition/PR_KA_09_FINAL_CLEANUP.md',
    'implementation/knowledge_acquisition/SPRINT_KA_ACCEPTANCE.md',
    'implementation/knowledge_acquisition/SPRINT_KA_CONFORMITY_MATRIX.md',
    'implementation/knowledge_acquisition/AV_KA_02_PREPARATION.md',
    'implementation/knowledge_acquisition/PRODUCT_IMPLEMENTATION_01_EPIC_PLAN.md',
    'implementation/knowledge_acquisition/PR_KA_08_ARCHITECTURE_TESTS_CLEANUP.md',
    'knowledge_layer/README.md',
    'knowledge_layer/acquisition/runtime-meta.ts',
  ] as const

  for (const doc of docs) {
    assert.equal(existsSync(join(root, doc)), true, `doc ausente: ${doc}`)
  }

  const pr09 = read(
    'implementation/knowledge_acquisition/PR_KA_09_FINAL_CLEANUP.md',
  )
  assert.match(pr09, /Status.*Implementado|Concluído/i)
  assert.match(pr09, /acquisition-runtime-complete/)
  assert.match(pr09, /AT-KA-08/)
  assert.match(pr09, /AV-KA-02/)

  const acceptance = read(
    'implementation/knowledge_acquisition/SPRINT_KA_ACCEPTANCE.md',
  )
  assert.match(acceptance, /PR-KA-09/)
  assert.match(acceptance, /acquisition-runtime-complete/)
  assert.match(acceptance, /AC-KA-01/)
  assert.match(acceptance, /AC-KA-12/)
  assert.match(acceptance, /AT-KA-08/)
  assert.doesNotMatch(acceptance, /AC-KA-12.*⏳/)
  assert.match(acceptance, /\*\*AC-KA-12\*\*.*✅/)

  for (let i = 1; i <= 12; i += 1) {
    const id = `AC-KA-${String(i).padStart(2, '0')}`
    assert.match(acceptance, new RegExp(id), `acceptance ausente: ${id}`)
  }

  const matrix = read(
    'implementation/knowledge_acquisition/SPRINT_KA_CONFORMITY_MATRIX.md',
  )
  assert.match(matrix, /PR-KA-09/)
  assert.match(matrix, /acquisition-runtime-complete/)
  assert.match(matrix, /AT-KA-08/)
  assert.match(matrix, /AV-KA-01/)

  const avPrep = read(
    'implementation/knowledge_acquisition/AV_KA_02_PREPARATION.md',
  )
  assert.match(avPrep, /PR-KA-09/)
  assert.match(avPrep, /acquisition-runtime-complete/)
  assert.match(avPrep, /AT-KA-08/)
  assert.match(avPrep, /AV-KA-02/)
  assert.match(avPrep, /pode ser executado|Pronto para execução|apta/i)

  const readme = read('knowledge_layer/README.md')
  assert.match(readme, /PR-KA-09/)
  assert.match(readme, /acquisition-runtime-complete/)
  assert.match(readme, /AT-KA-08/)

  const epic = read(
    'implementation/knowledge_acquisition/PRODUCT_IMPLEMENTATION_01_EPIC_PLAN.md',
  )
  assert.match(epic, /PR-KA-09/)
  assert.match(epic, /acquisition-runtime-complete/)
  assert.match(epic, /SPRINT_KA_ACCEPTANCE/)
  assert.match(epic, /AT-KA-08/)
  assert.match(
    epic,
    /Implementada.*acquisition-runtime-complete|✅.*PR-KA-09|✅ `acquisition-runtime-complete`/,
  )

  const runtimeMetaSrc = read('knowledge_layer/acquisition/runtime-meta.ts')
  assert.match(runtimeMetaSrc, /acquisition-runtime-complete/)
  assert.match(runtimeMetaSrc, /foundation-runtime-complete/)
  assert.match(runtimeMetaSrc, /search-runtime-complete/)
  assert.match(runtimeMetaSrc, /intelligence-runtime-complete/)
  assert.match(runtimeMetaSrc, /consumer-integration-complete/)
  assert.doesNotMatch(runtimeMetaSrc, /acquisition-architecture-tests-cleanup/)
  assert.doesNotMatch(runtimeMetaSrc, /reservado a PR-KA-09/)

  const foundationMeta = read('knowledge_layer/services/runtime-meta.ts')
  assert.match(foundationMeta, /foundation-runtime-complete/)
  assert.doesNotMatch(foundationMeta, /acquisition-runtime-complete/)

  const searchMeta = read('knowledge_layer/search/runtime-meta.ts')
  assert.match(searchMeta, /search-runtime-complete/)
  assert.doesNotMatch(searchMeta, /acquisition-runtime-complete/)

  const intelligenceMeta = read('knowledge_layer/intelligence/runtime-meta.ts')
  assert.match(intelligenceMeta, /intelligence-runtime-complete/)
  assert.doesNotMatch(intelligenceMeta, /acquisition-runtime-complete/)
  console.log('ok — AT-KA-08: docs Sprint KA sincronizados')

  // ═══════════════════════════════════════════════════════════════════════════
  // Registry AT-KA-08 + suite
  // ═══════════════════════════════════════════════════════════════════════════
  const packageJson = read('package.json')
  const suite = read('knowledge_layer/tests/kl-suite.ts')
  const kaSuite = read('knowledge_layer/tests/kl-acquisition-suite.ts')
  assert.match(packageJson, /"test:kl-acquisition-docs"/)
  assert.match(packageJson, /"test:kl-acquisition"/)
  assert.match(packageJson, /"test:kl"/)
  assert.match(suite, /AT-KA-08/)
  assert.match(suite, /kl-acquisition-docs-sync\.test\.ts/)
  assert.match(kaSuite, /AT-KA-08/)
  assert.match(kaSuite, /kl-acquisition-docs-sync\.test\.ts/)
  console.log('ok — AT-KA-08: registry e suite registrados')

  console.log(
    'ok — kl-acquisition-docs-sync (PR-KA-09) — AT-KA-08 Knowledge Acquisition Docs Sync',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
