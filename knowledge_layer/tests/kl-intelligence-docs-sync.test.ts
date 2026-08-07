/**
 * PR-INT-11 — Final Cleanup & Runtime Completion.
 * AT-INT-10 — Documentação sincronizada + runtime meta complete.
 *
 * Confirma o encerramento oficial da Sprint 3 sem alterar comportamento:
 * - KNOWLEDGE_INTELLIGENCE_RUNTIME.status = intelligence-runtime-complete
 * - Foundation permanece foundation-runtime-complete
 * - Search permanece search-runtime-complete
 * - AC-S3-01…12 rastreáveis / fechados
 * - docs Sprint 3 + README + Epic Plan sincronizados
 *
 * Executar: npm run test:kl-intelligence-docs
 * Suite Intelligence: npm run test:kl-intelligence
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
  INTELLIGENCE_RUNTIME,
  INTELLIGENCE_RUNTIME_META,
  KL_INTELLIGENCE_CONTRACTS,
  KL_INTELLIGENCE_FACTORIES,
  KL_INTELLIGENCE_INTERNAL,
  KL_INTELLIGENCE_SERVICES,
  KL_INTELLIGENCE_TYPES,
  KNOWLEDGE_INTELLIGENCE_RUNTIME,
} from '../intelligence'
import { SEARCH_RUNTIME_META } from '../search'

const root = join(process.cwd())

function read(rel: string) {
  return readFileSync(join(root, rel), 'utf8')
}

async function run() {
  // ═══════════════════════════════════════════════════════════════════════════
  // Identidade PR-INT-11 / intelligence-runtime-complete
  // ═══════════════════════════════════════════════════════════════════════════
  assert.equal(INTELLIGENCE_RUNTIME_META.phase, 'PR-INT-11')
  assert.equal(INTELLIGENCE_RUNTIME_META.status, 'intelligence-runtime-complete')
  assert.equal(INTELLIGENCE_RUNTIME.pr, 'PR-INT-11')
  assert.equal(INTELLIGENCE_RUNTIME.status, 'intelligence-runtime-complete')
  assert.equal(KNOWLEDGE_INTELLIGENCE_RUNTIME.pr, 'PR-INT-11')
  assert.equal(
    KNOWLEDGE_INTELLIGENCE_RUNTIME.status,
    'intelligence-runtime-complete',
  )
  assert.equal(
    KNOWLEDGE_INTELLIGENCE_RUNTIME.foundation,
    'foundation-runtime-complete',
  )
  assert.equal(
    KNOWLEDGE_INTELLIGENCE_RUNTIME.search,
    'search-runtime-complete',
  )
  assert.equal(KNOWLEDGE_INTELLIGENCE_RUNTIME.sprint, 3)
  assert.equal(INTELLIGENCE_RUNTIME_META.publicDoor, 'knowledge-services')
  assert.equal(INTELLIGENCE_RUNTIME_META.wired, true)
  assert.equal(INTELLIGENCE_RUNTIME_META.persistence, true)
  assert.equal(INTELLIGENCE_RUNTIME_META.organizational, true)
  assert.equal(INTELLIGENCE_RUNTIME_META.interpretation, true)
  assert.equal(INTELLIGENCE_RUNTIME_META.signalFamilies, true)
  assert.equal(INTELLIGENCE_RUNTIME_META.signalFamiliesB, true)
  assert.equal(INTELLIGENCE_RUNTIME_META.recommendation, true)
  assert.equal(INTELLIGENCE_RUNTIME_META.derivedLifecycle, true)
  assert.equal(INTELLIGENCE_RUNTIME_META.consumersWired, false)
  assert.equal(INTELLIGENCE_RUNTIME_META.ai, false)
  assert.equal(INTELLIGENCE_RUNTIME_META.learningEngine, false)
  assert.equal(INTELLIGENCE_RUNTIME_META.mentorAi, false)

  assert.equal(KL_INTELLIGENCE_SERVICES.phase, 'PR-INT-11')
  assert.equal(KL_INTELLIGENCE_SERVICES.status, 'intelligence-runtime-complete')
  assert.equal(KL_INTELLIGENCE_FACTORIES.phase, 'PR-INT-11')
  assert.equal(KL_INTELLIGENCE_FACTORIES.status, 'intelligence-runtime-complete')
  assert.equal(KL_INTELLIGENCE_TYPES.phase, 'PR-INT-11')
  assert.equal(KL_INTELLIGENCE_INTERNAL.phase, 'PR-INT-11')
  assert.equal(KL_INTELLIGENCE_CONTRACTS.phase, 'PR-INT-11')
  assert.equal(KL_INTELLIGENCE_FACTORIES.composesOnly, true)

  assert.equal(KNOWLEDGE_LAYER_RUNTIME.phase, 'PR-KL-08')
  assert.equal(KNOWLEDGE_LAYER_RUNTIME.status, 'foundation-runtime-complete')
  assert.equal(KNOWLEDGE_LAYER_RUNTIME.searchExtension, 'PR-SR-09')
  assert.equal(KNOWLEDGE_LAYER_RUNTIME.intelligenceExtension, 'PR-INT-09')
  assert.equal(KNOWLEDGE_LAYER_RUNTIME.publicDoor, 'knowledge-services')
  assert.equal(SEARCH_RUNTIME_META.status, 'search-runtime-complete')
  assert.equal(KL_PUBLIC_CONTRACTS.intelligenceRuntime, true)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesIntelligenceRuntimeFactory, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesEmbedding, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesSearchIndex, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesVectors, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesAsset, false)
  console.log(
    'ok — AT-INT-10: identidade PR-INT-11 / intelligence-runtime-complete',
  )

  // ═══════════════════════════════════════════════════════════════════════════
  // Superfície pública estável (sem mudança funcional)
  // ═══════════════════════════════════════════════════════════════════════════
  const kl = createKnowledgeServices()
  const status = kl.getRuntimeStatus()
  assert.equal(status.publicDoor, 'knowledge-services')
  assert.equal(status.searchRuntime, true)
  assert.equal(status.retrievalRuntime, true)
  assert.equal(status.intelligenceRuntime, true)
  assert.equal(status.recommendationRuntime, true)
  assert.equal(status.derivedRuntime, true)
  assert.equal(status.consumersWired, false)
  assert.equal(status.status, 'foundation-runtime-complete')
  assert.equal(typeof kl.intelligence.interpret, 'function')
  assert.equal(typeof kl.recommendation.recommend, 'function')
  assert.equal(typeof kl.derived.summary, 'function')
  assert.equal(typeof kl.derived.graph, 'function')

  const scope = { workspace_id: 'ws-at-int-10', scope: null as string | null }
  const interpretation = await kl.intelligence.interpret({
    intent: 'finalization',
    scope,
  })
  assert.equal(interpretation.empty, true)
  console.log(
    'ok — AT-INT-10: superfície pública estável; zero mudança funcional',
  )

  // ═══════════════════════════════════════════════════════════════════════════
  // Docs Sprint 3 sincronizados
  // ═══════════════════════════════════════════════════════════════════════════
  const docs = [
    'implementation/kl_sprint_3/PR_INT_11_FINAL_CLEANUP.md',
    'implementation/kl_sprint_3/SPRINT_3_ACCEPTANCE.md',
    'implementation/kl_sprint_3/SPRINT_3_CONFORMITY_MATRIX.md',
    'implementation/kl_sprint_3/AV_INT_02_PREPARATION.md',
    'implementation/kl_sprint_3/KL_IMPLEMENTATION_03_EPIC_PLAN.md',
    'knowledge_layer/README.md',
    'knowledge_layer/intelligence/KNOWLEDGE_INTELLIGENCE_RUNTIME_ARCHITECTURE.md',
    'knowledge_layer/intelligence/runtime-meta.ts',
  ] as const

  for (const doc of docs) {
    assert.equal(existsSync(join(root, doc)), true, `doc ausente: ${doc}`)
  }

  const pr11 = read('implementation/kl_sprint_3/PR_INT_11_FINAL_CLEANUP.md')
  assert.match(pr11, /Status.*Implementado|Concluído/i)
  assert.match(pr11, /intelligence-runtime-complete/)
  assert.match(pr11, /AT-INT-10/)
  assert.match(pr11, /AV-INT-02/)

  const acceptance = read('implementation/kl_sprint_3/SPRINT_3_ACCEPTANCE.md')
  assert.match(acceptance, /PR-INT-11/)
  assert.match(acceptance, /intelligence-runtime-complete/)
  assert.match(acceptance, /AC-S3-01/)
  assert.match(acceptance, /AC-S3-12/)
  assert.match(acceptance, /AT-INT-10/)
  assert.doesNotMatch(acceptance, /AC-S3-12.*⏳/)
  assert.match(acceptance, /\*\*AC-S3-12\*\*.*✅/)

  for (let i = 1; i <= 12; i += 1) {
    const id = `AC-S3-${String(i).padStart(2, '0')}`
    assert.match(acceptance, new RegExp(id), `acceptance ausente: ${id}`)
  }

  const matrix = read(
    'implementation/kl_sprint_3/SPRINT_3_CONFORMITY_MATRIX.md',
  )
  assert.match(matrix, /PR-INT-11/)
  assert.match(matrix, /intelligence-runtime-complete/)
  assert.match(matrix, /AT-INT-10/)
  assert.match(matrix, /AV-INT-01/)

  const avPrep = read('implementation/kl_sprint_3/AV_INT_02_PREPARATION.md')
  assert.match(avPrep, /PR-INT-11/)
  assert.match(avPrep, /intelligence-runtime-complete/)
  assert.match(avPrep, /AT-INT-10/)
  assert.match(avPrep, /AV-INT-02/)
  assert.match(avPrep, /pode ser executado|Pronto para execução/i)

  const readme = read('knowledge_layer/README.md')
  assert.match(readme, /PR-INT-11/)
  assert.match(readme, /intelligence-runtime-complete/)
  assert.match(readme, /AT-INT-10/)

  const epic = read(
    'implementation/kl_sprint_3/KL_IMPLEMENTATION_03_EPIC_PLAN.md',
  )
  assert.match(epic, /PR-INT-11/)
  assert.match(epic, /intelligence-runtime-complete/)
  assert.match(epic, /SPRINT_3_ACCEPTANCE/)
  assert.match(epic, /AT-INT-10/)

  const klInt = read(
    'knowledge_layer/intelligence/KNOWLEDGE_INTELLIGENCE_RUNTIME_ARCHITECTURE.md',
  )
  assert.match(klInt, /intelligence-runtime-complete|PR-INT-11/)
  assert.match(klInt, /AV-INT-02/)
  assert.match(klInt, /8\.1\.3/)

  const runtimeMetaSrc = read('knowledge_layer/intelligence/runtime-meta.ts')
  assert.match(runtimeMetaSrc, /intelligence-runtime-complete/)
  assert.match(runtimeMetaSrc, /foundation-runtime-complete/)
  assert.match(runtimeMetaSrc, /search-runtime-complete/)
  assert.doesNotMatch(runtimeMetaSrc, /architecture-tests-cleanup/)
  assert.doesNotMatch(runtimeMetaSrc, /reservado a PR-INT-11/)

  const foundationMeta = read('knowledge_layer/services/runtime-meta.ts')
  assert.match(foundationMeta, /foundation-runtime-complete/)
  assert.doesNotMatch(foundationMeta, /intelligence-runtime/)

  const searchMeta = read('knowledge_layer/search/runtime-meta.ts')
  assert.match(searchMeta, /search-runtime-complete/)
  assert.doesNotMatch(searchMeta, /intelligence-runtime/)
  console.log('ok — AT-INT-10: docs Sprint 3 sincronizados')

  // ═══════════════════════════════════════════════════════════════════════════
  // Registry AT-INT-10 + suite
  // ═══════════════════════════════════════════════════════════════════════════
  const packageJson = read('package.json')
  const suite = read('knowledge_layer/tests/kl-suite.ts')
  const intSuite = read('knowledge_layer/tests/kl-intelligence-suite.ts')
  assert.match(packageJson, /"test:kl-intelligence-docs"/)
  assert.match(packageJson, /"test:kl-intelligence"/)
  assert.match(packageJson, /"test:kl"/)
  assert.match(suite, /AT-INT-10/)
  assert.match(suite, /kl-intelligence-docs-sync\.test\.ts/)
  assert.match(intSuite, /AT-INT-10/)
  assert.match(intSuite, /kl-intelligence-docs-sync\.test\.ts/)
  console.log('ok — AT-INT-10: registry e suite registrados')

  console.log(
    'ok — kl-intelligence-docs-sync (PR-INT-11) — AT-INT-10 Documentação sincronizada',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
