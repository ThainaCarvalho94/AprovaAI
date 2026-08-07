/**
 * PR-CI-11 — Final Cleanup & Runtime Completion.
 * AT-CI-10 — Consumer Integration Docs Sync.
 *
 * Confirma o encerramento oficial da Sprint 4 sem alterar comportamento:
 * - CONSUMER_INTEGRATION_RUNTIME.status = consumer-integration-complete
 * - Foundation permanece foundation-runtime-complete
 * - Search permanece search-runtime-complete
 * - Intelligence permanece intelligence-runtime-complete
 * - AC-S4-01…16 rastreáveis / fechados
 * - docs Sprint 4 + README + Epic Plan sincronizados
 *
 * Executar: npm run test:kl-ci-docs
 * Suite CI: npm run test:kl-ci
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

const NEED = {
  intent: 'at-ci-10',
  scope: { workspace_id: 'ws-ci-10', user_id: null, scope: null },
}

async function run() {
  // ═══════════════════════════════════════════════════════════════════════════
  // Identidade PR-CI-11 / consumer-integration-complete
  // ═══════════════════════════════════════════════════════════════════════════
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.phase, 'PR-CI-11')
  assert.equal(
    CONSUMER_INTEGRATION_RUNTIME_META.status,
    'consumer-integration-complete',
  )
  assert.equal(CONSUMER_INTEGRATION_RUNTIME.pr, 'PR-CI-11')
  assert.equal(
    CONSUMER_INTEGRATION_RUNTIME.status,
    'consumer-integration-complete',
  )
  assert.equal(CONSUMER_INTEGRATION_RUNTIME.sprint, 4)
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
  assert.equal(CI_FACTORIES.status, 'consumer-integration-complete')
  assert.equal(CI_TYPES.phase, 'PR-CI-11')
  assert.equal(CI_INTERNAL.phase, 'PR-CI-11')
  assert.equal(CI_CONTRACTS.phase, 'PR-CI-11')
  assert.equal(CI_FACTORIES.composesOnly, true)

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
  console.log(
    'ok — AT-CI-10: identidade PR-CI-11 / consumer-integration-complete',
  )

  // ═══════════════════════════════════════════════════════════════════════════
  // Superfície pública estável (sem mudança funcional)
  // ═══════════════════════════════════════════════════════════════════════════
  const kl = createKnowledgeServices()
  const status = kl.getRuntimeStatus()
  assert.equal(status.publicDoor, 'knowledge-services')
  assert.equal(status.searchRuntime, true)
  assert.equal(status.intelligenceRuntime, true)
  assert.equal(status.assetOnSurface, false)

  const le = createLearningEngine()
  const dash = await le.fulfillDashboard(NEED)
  const mentor = await le.fulfillMentor(NEED)
  assert.equal(dash.metadata.wired, true)
  assert.equal(mentor.metadata.wired, true)

  const ci = createConsumerIntegrationRuntime()
  assert.ok(ci.dashboard)
  assert.ok(ci.studySession)
  assert.ok(ci.guidedStudy)
  assert.ok(ci.coach)
  assert.ok(ci.review)
  assert.ok(ci.practice)
  assert.ok(ci.mentor)
  console.log(
    'ok — AT-CI-10: superfície pública estável; zero mudança funcional',
  )

  // ═══════════════════════════════════════════════════════════════════════════
  // Docs Sprint 4 sincronizados
  // ═══════════════════════════════════════════════════════════════════════════
  const docs = [
    'implementation/consumer_integration/PR_CI_11_FINAL_CLEANUP.md',
    'implementation/consumer_integration/SPRINT_4_ACCEPTANCE.md',
    'implementation/consumer_integration/SPRINT_4_CONFORMITY_MATRIX.md',
    'implementation/consumer_integration/AV_CI_02_PREPARATION.md',
    'implementation/consumer_integration/CI_IMPLEMENTATION_01_EPIC_PLAN.md',
    'implementation/consumer_integration/PR_CI_10_ARCHITECTURE_TESTS_CONSOLIDATION.md',
    'knowledge_layer/README.md',
    'learning_engine/README.md',
    'consumer_integration/runtime-meta.ts',
  ] as const

  for (const doc of docs) {
    assert.equal(existsSync(join(root, doc)), true, `doc ausente: ${doc}`)
  }

  const pr11 = read(
    'implementation/consumer_integration/PR_CI_11_FINAL_CLEANUP.md',
  )
  assert.match(pr11, /Status.*Implementado|Concluído/i)
  assert.match(pr11, /consumer-integration-complete/)
  assert.match(pr11, /AT-CI-10/)
  assert.match(pr11, /AV-CI-02/)

  const acceptance = read(
    'implementation/consumer_integration/SPRINT_4_ACCEPTANCE.md',
  )
  assert.match(acceptance, /PR-CI-11/)
  assert.match(acceptance, /consumer-integration-complete/)
  assert.match(acceptance, /AC-S4-01/)
  assert.match(acceptance, /AC-S4-16/)
  assert.match(acceptance, /AT-CI-10/)
  assert.doesNotMatch(acceptance, /AC-S4-15.*⏳/)
  assert.match(acceptance, /\*\*AC-S4-15\*\*.*✅/)

  for (let i = 1; i <= 16; i += 1) {
    const id = `AC-S4-${String(i).padStart(2, '0')}`
    assert.match(acceptance, new RegExp(id), `acceptance ausente: ${id}`)
  }

  const matrix = read(
    'implementation/consumer_integration/SPRINT_4_CONFORMITY_MATRIX.md',
  )
  assert.match(matrix, /PR-CI-11/)
  assert.match(matrix, /consumer-integration-complete/)
  assert.match(matrix, /AT-CI-10/)
  assert.match(matrix, /AV-CI-01/)

  const avPrep = read(
    'implementation/consumer_integration/AV_CI_02_PREPARATION.md',
  )
  assert.match(avPrep, /PR-CI-11/)
  assert.match(avPrep, /consumer-integration-complete/)
  assert.match(avPrep, /AT-CI-10/)
  assert.match(avPrep, /AV-CI-02/)
  assert.match(avPrep, /pode ser executado|Pronto para execução|apta/i)

  const readme = read('knowledge_layer/README.md')
  assert.match(readme, /PR-CI-11/)
  assert.match(readme, /consumer-integration-complete/)
  assert.match(readme, /AT-CI-10/)

  const leReadme = read('learning_engine/README.md')
  assert.match(leReadme, /PR-CI-11|consumer-integration-complete/)

  const epic = read(
    'implementation/consumer_integration/CI_IMPLEMENTATION_01_EPIC_PLAN.md',
  )
  assert.match(epic, /PR-CI-11/)
  assert.match(epic, /consumer-integration-complete/)
  assert.match(epic, /SPRINT_4_ACCEPTANCE/)
  assert.match(epic, /AT-CI-10/)
  assert.match(epic, /Implementada.*consumer-integration-complete|✅.*PR-CI-11/)

  const runtimeMetaSrc = read('consumer_integration/runtime-meta.ts')
  assert.match(runtimeMetaSrc, /consumer-integration-complete/)
  assert.match(runtimeMetaSrc, /foundation-runtime-complete/)
  assert.match(runtimeMetaSrc, /search-runtime-complete/)
  assert.match(runtimeMetaSrc, /intelligence-runtime-complete/)
  assert.doesNotMatch(runtimeMetaSrc, /architecture-tests-ci/)
  assert.doesNotMatch(runtimeMetaSrc, /reservado a PR-CI-11/)

  const foundationMeta = read('knowledge_layer/services/runtime-meta.ts')
  assert.match(foundationMeta, /foundation-runtime-complete/)
  assert.doesNotMatch(foundationMeta, /consumer-integration/)

  const searchMeta = read('knowledge_layer/search/runtime-meta.ts')
  assert.match(searchMeta, /search-runtime-complete/)
  assert.doesNotMatch(searchMeta, /consumer-integration/)

  const intelligenceMeta = read('knowledge_layer/intelligence/runtime-meta.ts')
  assert.match(intelligenceMeta, /intelligence-runtime-complete/)
  assert.doesNotMatch(intelligenceMeta, /consumer-integration-complete/)
  console.log('ok — AT-CI-10: docs Sprint 4 sincronizados')

  // ═══════════════════════════════════════════════════════════════════════════
  // Registry AT-CI-10 + suite
  // ═══════════════════════════════════════════════════════════════════════════
  const packageJson = read('package.json')
  const suite = read('knowledge_layer/tests/kl-suite.ts')
  const ciSuite = read('knowledge_layer/tests/kl-ci-suite.ts')
  assert.match(packageJson, /"test:kl-ci-docs"/)
  assert.match(packageJson, /"test:kl-ci"/)
  assert.match(packageJson, /"test:kl"/)
  assert.match(suite, /AT-CI-10/)
  assert.match(suite, /kl-ci-docs-sync\.test\.ts/)
  assert.match(ciSuite, /AT-CI-10/)
  assert.match(ciSuite, /kl-ci-docs-sync\.test\.ts/)
  console.log('ok — AT-CI-10: registry e suite registrados')

  console.log(
    'ok — kl-ci-docs-sync (PR-CI-11) — AT-CI-10 Consumer Integration Docs Sync',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
