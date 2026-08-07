/**
 * PR-INT-09 — Knowledge Services Extension (AT-INT-08).
 *
 * Garante:
 * - Intelligence Runtime inacessível externamente (só via `@/knowledge_layer`)
 * - Knowledge Services = única porta pública
 * - adapters thin (interpret / recommend / summary / graph)
 * - nenhum tipo interno vazou (repos / providers / runtime factory)
 * - barrel público permanece único
 * - dependências continuam unidirecionais
 * - Foundation + Search preservados
 *
 * Executar: npm run test:kl-intelligence-services
 * Suite completa: npm run test:kl
 */
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

import {
  createKnowledgeServices,
  KL_PUBLIC_CONTRACTS,
  KNOWLEDGE_LAYER_RUNTIME,
  type KlGraphView,
  type KlInterpretationView,
  type KlRecommendationView,
  type KlSignalBundleView,
  type KlSummaryView,
} from '@/knowledge_layer'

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

const FORBIDDEN_PUBLIC_LEAK =
  /\b(createIntelligenceRuntime|KNOWLEDGE_INTELLIGENCE_RUNTIME|INTELLIGENCE_RUNTIME|OrganizationalKnowledgeServicePort|AssembledContextPort|SignalsServicePort|EmbeddingServicePort|IndexServicePort|createSearchRuntime|SEARCH_RUNTIME|KlOrganizationalRepositoryPort|DerivedRepositoryPort|InterpretationStrategyProvider|RecommendationStrategyProvider|DerivedStrategyProvider)\b/

const FORBIDDEN_EXTERNAL_INTELLIGENCE =
  /from\s+['"]@\/knowledge_layer\/intelligence(?:\/[^'"]*)?['"]|from\s+['"](?:\.\.\/)*knowledge_layer\/intelligence(?:\/[^'"]*)?['"]/

async function run() {
  // ── Estrutura de extensão pública ─────────────────────────────────────────
  for (const rel of [
    'knowledge_layer/ports/intelligence.port.ts',
    'knowledge_layer/ports/recommendation.port.ts',
    'knowledge_layer/ports/derived.port.ts',
    'knowledge_layer/services/intelligence.service.ts',
    'knowledge_layer/services/recommendation.service.ts',
    'knowledge_layer/services/derived.service.ts',
  ]) {
    assert.equal(existsSync(join(root, rel)), true, `ausente: ${rel}`)
  }
  console.log('ok — ports/services públicos Intelligence/Recommendation/Derived presentes')

  // ── Factory pública compõe Intelligence Runtime ───────────────────────────
  const kl = createKnowledgeServices()
  const status = kl.getRuntimeStatus()
  assert.equal(status.publicDoor, 'knowledge-services')
  assert.equal(status.searchRuntime, true)
  assert.equal(status.retrievalRuntime, true)
  assert.equal(status.intelligenceRuntime, true)
  assert.equal(status.recommendationRuntime, true)
  assert.equal(status.derivedRuntime, true)
  assert.equal(status.consumersWired, false)
  assert.equal(status.assetOnSurface, false)
  assert.equal(status.phase, 'PR-KL-08')
  assert.equal(status.status, 'foundation-runtime-complete')
  assert.equal(typeof kl.intelligence.interpret, 'function')
  assert.equal(typeof kl.recommendation.recommend, 'function')
  assert.equal(typeof kl.derived.summary, 'function')
  assert.equal(typeof kl.derived.graph, 'function')
  assert.equal(typeof kl.search.search, 'function')
  assert.equal(KNOWLEDGE_LAYER_RUNTIME.searchExtension, 'PR-SR-09')
  assert.equal(KNOWLEDGE_LAYER_RUNTIME.intelligenceExtension, 'PR-INT-09')
  assert.equal(KNOWLEDGE_LAYER_RUNTIME.intelligenceRuntime, true)
  assert.equal(KNOWLEDGE_LAYER_RUNTIME.recommendationRuntime, true)
  assert.equal(KNOWLEDGE_LAYER_RUNTIME.derivedRuntime, true)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesEmbedding, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesSearchIndex, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesVectors, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesAsset, false)
  assert.equal(KL_PUBLIC_CONTRACTS.exposesIntelligenceRuntimeFactory, false)
  assert.equal(KL_PUBLIC_CONTRACTS.intelligenceRuntime, true)
  console.log('ok — createKnowledgeServices expõe interpret/recommend/summary/graph')

  // ── Wiring funcional (sem lógica nova) ────────────────────────────────────
  const scope = { workspace_id: 'ws-int-ext', scope: null as string | null }

  const interpretation: KlInterpretationView = await kl.intelligence.interpret({
    intent: 'empty',
    scope,
  })
  assert.equal(interpretation.empty, true)
  assert.equal(interpretation.concepts.length, 0)
  assert.equal(interpretation.references.length, 0)
  assert.equal(interpretation.scope.workspace_id, 'ws-int-ext')

  const emptyBundle: KlSignalBundleView = {
    evidence: [],
    confidence: [],
    ranking: [],
    priority: [],
    weakness: [],
    review: [],
    scope,
    empty: true,
    metadata: {},
  }
  const recommendation: KlRecommendationView =
    await kl.recommendation.recommend({
      intent: 'empty',
      scope,
      signal_bundle: emptyBundle,
    })
  assert.equal(recommendation.empty, true)
  assert.equal(recommendation.recommendations.length, 0)
  assert.equal(recommendation.scope.workspace_id, 'ws-int-ext')

  const summary: KlSummaryView = await kl.derived.summary({
    workspace_id: 'ws-int-ext',
    scope: null,
    interpretation,
  })
  assert.equal(summary.workspace_id, 'ws-int-ext')
  assert.equal(summary.status, 'pending')
  assert.equal(typeof summary.summary_id, 'string')

  const graph: KlGraphView = await kl.derived.graph({
    workspace_id: 'ws-int-ext',
    scope: null,
    interpretation,
  })
  assert.equal(graph.workspace_id, 'ws-int-ext')
  assert.equal(graph.status, 'pending')
  assert.equal(typeof graph.graph_view_id, 'string')
  console.log('ok — interpret/recommend/summary/graph wired (empty path)')

  // ── Barrel público único; sem vazamento interno ───────────────────────────
  const barrel = read('knowledge_layer/index.ts')
  const barrelCode = stripComments(barrel)
  assert.match(barrelCode, /IntelligenceServicePort/)
  assert.match(barrelCode, /RecommendationServicePort/)
  assert.match(barrelCode, /DerivedIntelligenceServicePort/)
  assert.match(barrelCode, /KlInterpretationView/)
  assert.match(barrelCode, /KlRecommendationView/)
  assert.match(barrelCode, /KlSummaryView/)
  assert.match(barrelCode, /KlGraphView/)
  assert.match(barrelCode, /createIntelligenceService/)
  assert.match(barrelCode, /createRecommendationService/)
  assert.match(barrelCode, /createDerivedIntelligenceService/)
  assert.doesNotMatch(barrelCode, /from\s+['"]\.\/intelligence/)
  assert.doesNotMatch(barrelCode, /createIntelligenceRuntime/)
  assert.doesNotMatch(barrelCode, /KNOWLEDGE_INTELLIGENCE_RUNTIME\b/)
  assert.doesNotMatch(barrelCode, /INTELLIGENCE_RUNTIME\b/)
  assert.doesNotMatch(barrelCode, /from\s+['"]\.\/search/)
  assert.doesNotMatch(barrelCode, /createSearchRuntime/)
  assert.doesNotMatch(barrelCode, FORBIDDEN_PUBLIC_LEAK)
  assert.doesNotMatch(barrel, /export\s+\*\s+from/)
  console.log('ok — barrel único; DTOs limpos; runtime Intelligence ausente')

  // ── KnowledgeServicePort contém sub-portas Intelligence ───────────────────
  const knowledgePort = stripComments(
    read('knowledge_layer/ports/knowledge.port.ts'),
  )
  assert.match(knowledgePort, /\bintelligence\b/)
  assert.match(knowledgePort, /\brecommendation\b/)
  assert.match(knowledgePort, /\bderived\b/)
  assert.doesNotMatch(knowledgePort, /\borganizational\b/i)
  assert.doesNotMatch(knowledgePort, /\bsignals\b/i)
  console.log('ok — KnowledgeServicePort += intelligence | recommendation | derived')

  // ── Ports públicos thin (só verbos de superfície) ─────────────────────────
  const intelligencePort = stripComments(
    read('knowledge_layer/ports/intelligence.port.ts'),
  )
  const recommendationPort = stripComments(
    read('knowledge_layer/ports/recommendation.port.ts'),
  )
  const derivedPort = stripComments(read('knowledge_layer/ports/derived.port.ts'))
  assert.match(intelligencePort, /\binterpret\(/)
  assert.doesNotMatch(intelligencePort, /\bnormalize\b|\bextractKnowledge\b|\bbuildInterpretation\b/)
  assert.match(recommendationPort, /\brecommend\(/)
  assert.doesNotMatch(recommendationPort, /\bevaluateSignals\b|\bbuildRecommendations\b/)
  assert.match(derivedPort, /\bsummary\(/)
  assert.match(derivedPort, /\bgraph\(/)
  assert.doesNotMatch(derivedPort, /\bbuildSummary\b|\bbuildGraphView\b|\bactivate\b|\bobsolete\b|\brebuild\b/)
  console.log('ok — ports públicos thin (interpret/recommend/summary/graph)')

  // ── Externos não importam intelligence/* ──────────────────────────────────
  const externalDirs = ['app', 'modules', 'components', 'services', 'learning_engine']
  for (const dir of externalDirs) {
    for (const file of listTsFiles(dir)) {
      const src = read(file)
      assert.doesNotMatch(
        src,
        FORBIDDEN_EXTERNAL_INTELLIGENCE,
        `Intelligence Runtime inacessível externamente: ${file}`,
      )
      assert.doesNotMatch(
        src,
        /from\s+['"]@\/knowledge_layer\/(services|ports|factories|search|intelligence)/,
        `porta profunda proibida: ${file}`,
      )
    }
  }
  console.log('ok — Intelligence Runtime inacessível fora de knowledge_layer/**')

  // ── Dependência unidirecional: KS → Intelligence → (não LE / não core) ────
  const factorySrc = stripComments(
    read('knowledge_layer/factories/create-knowledge-services.ts'),
  )
  assert.match(factorySrc, /createIntelligenceRuntime/)
  assert.match(factorySrc, /createIntelligenceService/)
  assert.match(factorySrc, /createRecommendationService/)
  assert.match(factorySrc, /createDerivedIntelligenceService/)
  assert.match(factorySrc, /createSearchRuntime/)
  assert.doesNotMatch(factorySrc, /from\s+['"]@\/learning_engine/)
  assert.doesNotMatch(
    factorySrc,
    /from\s+['"]\.\.\/(core|processing|repositories)/,
  )

  for (const file of [
    'knowledge_layer/services/intelligence.service.ts',
    'knowledge_layer/services/recommendation.service.ts',
    'knowledge_layer/services/derived.service.ts',
  ]) {
    const src = stripComments(read(file))
    assert.match(src, /from\s+['"]\.\.\/intelligence\//)
    assert.doesNotMatch(src, /from\s+['"]\.\.\/(core|processing|repositories|search)/)
    assert.doesNotMatch(src, /from\s+['"]@\/learning_engine/)
    assert.doesNotMatch(src, FORBIDDEN_PUBLIC_LEAK)
  }

  const intelligenceFiles = listTsFiles('knowledge_layer/intelligence')
  for (const file of intelligenceFiles) {
    const src = read(file)
    assert.doesNotMatch(
      src,
      /from\s+['"]@\/learning_engine/,
      `Intelligence ↛ LE: ${file}`,
    )
    assert.doesNotMatch(
      src,
      /from\s+['"]@\/knowledge_layer(?:\/(?:services|ports|factories)(?:\/[^'"]*)?)?['"]/,
      `Intelligence ↛ porta pública KS: ${file}`,
    )
    assert.doesNotMatch(
      src,
      /from\s+['"]\.\.\/\.\.\/(services|ports|factories)(?:\/[^'"]*)?['"]/,
      `Intelligence ↛ Knowledge Services públicos: ${file}`,
    )
  }
  console.log('ok — dependências unidirecionais Consumers → KS → Intelligence')

  // ── Foundation + Search Runtime intocados ─────────────────────────────────
  const foundationMeta = read('knowledge_layer/services/runtime-meta.ts')
  assert.match(foundationMeta, /foundation-runtime-complete/)
  assert.match(foundationMeta, /PR-KL-08/)
  assert.doesNotMatch(stripComments(foundationMeta), /intelligence-runtime/)

  const searchMeta = read('knowledge_layer/search/runtime-meta.ts')
  assert.match(searchMeta, /search-runtime-complete/)
  assert.doesNotMatch(stripComments(searchMeta), /intelligence-runtime/)
  console.log('ok — Foundation + Search Runtime preservados')

  console.log(
    'ok — kl-intelligence-services-extension (AT-INT-08) — PR-INT-09',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
