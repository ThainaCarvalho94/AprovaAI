/**
 * PR-SR-09 — Final Cleanup & Docs Sync.
 * AT-SR-10 — Documentação sincronizada + runtime meta complete.
 *
 * Confirma o encerramento oficial da Sprint 2 sem alterar comportamento:
 * - SEARCH_RUNTIME_META.status = search-runtime-complete
 * - Foundation permanece foundation-runtime-complete
 * - AC-S2-01…12 rastreáveis / fechados
 * - docs Sprint 2 + README + Epic Plan sincronizados
 *
 * Executar: npm run test:kl-search-docs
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
  KL_SEARCH_CONTRACTS,
  KL_SEARCH_FACTORIES,
  KL_SEARCH_INTERNAL,
  KL_SEARCH_SERVICES,
  KL_SEARCH_TYPES,
  SEARCH_RUNTIME,
  SEARCH_RUNTIME_META,
} from '../search'

const root = join(process.cwd())

function read(rel: string) {
  return readFileSync(join(root, rel), 'utf8')
}

async function run() {
  // ═══════════════════════════════════════════════════════════════════════════
  // Identidade PR-SR-09 / search-runtime-complete
  // ═══════════════════════════════════════════════════════════════════════════
  assert.equal(SEARCH_RUNTIME_META.phase, 'PR-SR-09')
  assert.equal(SEARCH_RUNTIME_META.status, 'search-runtime-complete')
  assert.equal(SEARCH_RUNTIME.pr, 'PR-SR-09')
  assert.equal(SEARCH_RUNTIME.status, 'search-runtime-complete')
  assert.equal(SEARCH_RUNTIME.foundation, 'foundation-runtime-complete')
  assert.equal(SEARCH_RUNTIME.sprint, 2)
  assert.equal(SEARCH_RUNTIME_META.publicDoor, 'knowledge-services')
  assert.equal(SEARCH_RUNTIME_META.wired, true)
  assert.equal(SEARCH_RUNTIME_META.persistence, true)
  assert.equal(SEARCH_RUNTIME_META.embeddings, true)
  assert.equal(SEARCH_RUNTIME_META.indexing, true)
  assert.equal(SEARCH_RUNTIME_META.retrieval, true)
  assert.equal(SEARCH_RUNTIME_META.contextAssembly, true)
  assert.equal(SEARCH_RUNTIME_META.searchLocate, true)
  assert.equal(SEARCH_RUNTIME_META.consumersWired, false)
  assert.equal(SEARCH_RUNTIME_META.realEmbeddingProvider, false)
  assert.equal(SEARCH_RUNTIME_META.realIndexProvider, false)
  assert.equal(SEARCH_RUNTIME_META.semanticRetrieval, false)

  assert.equal(KL_SEARCH_SERVICES.phase, 'PR-SR-09')
  assert.equal(KL_SEARCH_SERVICES.status, 'search-runtime-complete')
  assert.equal(KL_SEARCH_FACTORIES.phase, 'PR-SR-09')
  assert.equal(KL_SEARCH_TYPES.phase, 'PR-SR-09')
  assert.equal(KL_SEARCH_INTERNAL.phase, 'PR-SR-09')
  assert.equal(KL_SEARCH_CONTRACTS.phase, 'PR-SR-09')
  assert.equal(KL_SEARCH_FACTORIES.composesOnly, true)

  assert.equal(KNOWLEDGE_LAYER_RUNTIME.phase, 'PR-KL-08')
  assert.equal(KNOWLEDGE_LAYER_RUNTIME.status, 'foundation-runtime-complete')
  assert.equal(KNOWLEDGE_LAYER_RUNTIME.searchExtension, 'PR-SR-09')
  assert.equal(KNOWLEDGE_LAYER_RUNTIME.publicDoor, 'knowledge-services')
  assert.equal(KL_PUBLIC_CONTRACTS.phase, 'PR-SR-09')
  assert.equal(KL_PUBLIC_CONTRACTS.status, 'search-runtime-complete')
  assert.equal(KL_PUBLIC_CONTRACTS.exposesEmbedding, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesSearchIndex, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesVectors, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesAsset, false)
  console.log('ok — AT-SR-10: identidade PR-SR-09 / search-runtime-complete')

  // ═══════════════════════════════════════════════════════════════════════════
  // Superfície pública estável (sem mudança funcional)
  // ═══════════════════════════════════════════════════════════════════════════
  const kl = createKnowledgeServices()
  const status = kl.getRuntimeStatus()
  assert.equal(status.publicDoor, 'knowledge-services')
  assert.equal(status.searchRuntime, true)
  assert.equal(status.retrievalRuntime, true)
  assert.equal(status.consumersWired, false)
  assert.equal(status.status, 'foundation-runtime-complete')
  assert.equal(typeof kl.search.search, 'function')
  assert.equal(typeof kl.retrieval.retrieve, 'function')
  assert.equal(typeof kl.context.assembleContext, 'function')

  const scope = { workspace_id: 'ws-at-sr-10', scope: null as string | null }
  const searchResult = await kl.search.search({ query: 'finalization', scope })
  assert.equal(searchResult.empty, true)
  console.log('ok — AT-SR-10: superfície pública estável; zero mudança funcional')

  // ═══════════════════════════════════════════════════════════════════════════
  // Docs Sprint 2 sincronizados
  // ═══════════════════════════════════════════════════════════════════════════
  const docs = [
    'implementation/kl_sprint_2/PR_SR_09_FINAL_CLEANUP.md',
    'implementation/kl_sprint_2/SPRINT_2_ACCEPTANCE.md',
    'implementation/kl_sprint_2/SPRINT_2_CONFORMITY_MATRIX.md',
    'implementation/kl_sprint_2/AV_SR_02_PREPARATION.md',
    'implementation/kl_sprint_2/KL_IMPLEMENTATION_02_EPIC_PLAN.md',
    'knowledge_layer/README.md',
    'knowledge_layer/search/SEARCH_RUNTIME_ARCHITECTURE.md',
    'knowledge_layer/search/runtime-meta.ts',
  ] as const

  for (const doc of docs) {
    assert.equal(existsSync(join(root, doc)), true, `doc ausente: ${doc}`)
  }

  const pr09 = read('implementation/kl_sprint_2/PR_SR_09_FINAL_CLEANUP.md')
  assert.match(pr09, /Status.*Implementado|Concluído/i)
  assert.match(pr09, /search-runtime-complete/)
  assert.match(pr09, /AT-SR-10/)
  assert.match(pr09, /AV-SR-02/)

  const acceptance = read('implementation/kl_sprint_2/SPRINT_2_ACCEPTANCE.md')
  assert.match(acceptance, /PR-SR-09/)
  assert.match(acceptance, /search-runtime-complete/)
  assert.match(acceptance, /AC-S2-01/)
  assert.match(acceptance, /AC-S2-12/)
  assert.match(acceptance, /AT-SR-10/)
  assert.doesNotMatch(acceptance, /AC-S2-12.*⏳/)
  assert.match(acceptance, /\*\*AC-S2-12\*\*.*✅/)

  for (let i = 1; i <= 12; i += 1) {
    const id = `AC-S2-${String(i).padStart(2, '0')}`
    assert.match(acceptance, new RegExp(id), `acceptance ausente: ${id}`)
  }

  const matrix = read(
    'implementation/kl_sprint_2/SPRINT_2_CONFORMITY_MATRIX.md',
  )
  assert.match(matrix, /PR-SR-09/)
  assert.match(matrix, /search-runtime-complete/)
  assert.match(matrix, /AT-SR-10/)
  assert.match(matrix, /AV-SR-01/)

  const avPrep = read('implementation/kl_sprint_2/AV_SR_02_PREPARATION.md')
  assert.match(avPrep, /PR-SR-09/)
  assert.match(avPrep, /search-runtime-complete/)
  assert.match(avPrep, /AT-SR-10/)
  assert.match(avPrep, /AV-SR-02/)
  assert.match(avPrep, /pode ser executado|Pronto para execução/i)

  const readme = read('knowledge_layer/README.md')
  assert.match(readme, /PR-SR-09/)
  assert.match(readme, /search-runtime-complete/)
  assert.match(readme, /AT-SR-10/)

  const epic = read(
    'implementation/kl_sprint_2/KL_IMPLEMENTATION_02_EPIC_PLAN.md',
  )
  assert.match(epic, /PR-SR-09/)
  assert.match(epic, /search-runtime-complete/)
  assert.match(epic, /SPRINT_2_ACCEPTANCE/)
  assert.match(epic, /AT-SR-10/)

  const klSr = read('knowledge_layer/search/SEARCH_RUNTIME_ARCHITECTURE.md')
  assert.match(klSr, /search-runtime-complete|PR-SR-09/)
  assert.match(klSr, /AV-SR-02/)

  const runtimeMetaSrc = read('knowledge_layer/search/runtime-meta.ts')
  assert.match(runtimeMetaSrc, /search-runtime-complete/)
  assert.match(runtimeMetaSrc, /foundation-runtime-complete/)
  assert.doesNotMatch(runtimeMetaSrc, /architecture-tests-cleanup/)
  assert.doesNotMatch(runtimeMetaSrc, /reservado a PR-SR-09/)

  const foundationMeta = read('knowledge_layer/services/runtime-meta.ts')
  assert.match(foundationMeta, /foundation-runtime-complete/)
  assert.doesNotMatch(foundationMeta, /search-runtime/)
  console.log('ok — AT-SR-10: docs Sprint 2 sincronizados')

  // ═══════════════════════════════════════════════════════════════════════════
  // Registry AT-SR-10 + suite
  // ═══════════════════════════════════════════════════════════════════════════
  const packageJson = read('package.json')
  const suite = read('knowledge_layer/tests/kl-suite.ts')
  assert.match(packageJson, /"test:kl-search-docs"/)
  assert.match(packageJson, /"test:kl"/)
  assert.match(suite, /AT-SR-10/)
  assert.match(suite, /kl-search-docs-sync\.test\.ts/)
  console.log('ok — AT-SR-10: registry e suite registrados')

  console.log(
    'ok — kl-search-docs-sync (PR-SR-09) — AT-SR-10 Documentação sincronizada',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
