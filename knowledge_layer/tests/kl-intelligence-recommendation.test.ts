/**
 * PR-INT-07 — Recommendation Runtime.
 * AT-INT-06 — Recommendation consome KlSignalBundleView · determinismo · isolamento.
 *
 * Valida:
 * - Recommendation consome apenas KlSignalBundleView
 * - determinismo (recommend / evaluateSignals / buildRecommendations)
 * - recomendações consistentes com sinais
 * - ausência de IA
 * - ausência de integração LE
 * - isolamento arquitetural (sem Assembled Context / search / kl_core / kl_search)
 *
 * Executar: npm run test:kl-intelligence-recommendation
 * Suite completa: npm run test:kl
 */
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import {
  createEmptyAssembledContext,
  createInMemoryAssembledContextPort,
  createIntelligenceRuntime,
  createStructuralInterpretationStrategy,
  createStructuralRecommendationStrategy,
  createStructuralSignalStrategy,
  INTELLIGENCE_RUNTIME_META,
  KlIntelligenceError,
  KL_INTELLIGENCE_CONTRACTS,
  KL_INTELLIGENCE_INTERNAL,
  KL_INTELLIGENCE_SERVICES,
  type KlAssembledContextView,
  type KlRecommendationNeed,
  type KlSignalBundleView,
} from '../intelligence'

const root = join(process.cwd())

function read(rel: string) {
  return readFileSync(join(root, rel), 'utf8')
}

function stripComments(src: string) {
  return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')
}

function fixtureContext(workspace = 'ws-rec'): KlAssembledContextView {
  return {
    items: [
      {
        chunk_id: 'chk-2',
        version_id: 'ver-1',
        document_id: 'doc-1',
        source_id: 'src-1',
      },
      {
        chunk_id: 'chk-1',
        version_id: 'ver-1',
        document_id: 'doc-1',
        source_id: 'src-1',
      },
    ],
    references: [
      {
        chunk_id: 'chk-2',
        version_id: 'ver-1',
        document_id: 'doc-1',
        source_id: 'src-1',
      },
      {
        chunk_id: 'chk-1',
        version_id: 'ver-1',
        document_id: 'doc-1',
        source_id: 'src-1',
      },
    ],
    documents: [
      {
        document_id: 'doc-1',
        version_id: 'ver-1',
        source_id: 'src-1',
        presentation_order: 0,
        chunks: [
          {
            chunk_id: 'chk-1',
            version_id: 'ver-1',
            document_id: 'doc-1',
            source_id: 'src-1',
            presentation_order: 0,
            structural_score: 1,
            origin: 'search_index_active',
            from_retrieval_set: true,
            metadata: {},
          },
          {
            chunk_id: 'chk-2',
            version_id: 'ver-1',
            document_id: 'doc-1',
            source_id: 'src-1',
            presentation_order: 1,
            structural_score: 0.5,
            origin: 'search_index_active',
            from_retrieval_set: true,
            metadata: {},
          },
        ],
      },
    ],
    versions: [
      {
        version_id: 'ver-1',
        document_id: 'doc-1',
        source_id: 'src-1',
      },
    ],
    chunks: [
      {
        chunk_id: 'chk-1',
        version_id: 'ver-1',
        document_id: 'doc-1',
        source_id: 'src-1',
        presentation_order: 0,
        structural_score: 1,
        origin: 'search_index_active',
        from_retrieval_set: true,
        metadata: {},
      },
      {
        chunk_id: 'chk-2',
        version_id: 'ver-1',
        document_id: 'doc-1',
        source_id: 'src-1',
        presentation_order: 1,
        structural_score: 0.5,
        origin: 'search_index_active',
        from_retrieval_set: true,
        metadata: {},
      },
    ],
    citations: [
      {
        chunk_id: 'chk-1',
        version_id: 'ver-1',
        document_id: 'doc-1',
        source_id: 'src-1',
        presentation_order: 0,
        from_retrieval_set: true,
        organization_role: 'context_ref',
        metadata: {},
      },
    ],
    scope: { workspace_id: workspace, scope: 'catálogo' },
    consumer_profile: 'test',
    empty: false,
    metadata: { assembled_by: 'fixture' },
  }
}

async function run() {
  // ── Meta de fase ──────────────────────────────────────────────────────────
  assert.ok(
      INTELLIGENCE_RUNTIME_META.phase === 'PR-INT-07' ||
      INTELLIGENCE_RUNTIME_META.phase === 'PR-INT-08' ||
      INTELLIGENCE_RUNTIME_META.phase === 'PR-INT-09' ||
      INTELLIGENCE_RUNTIME_META.phase === 'PR-INT-10' ||
      INTELLIGENCE_RUNTIME_META.phase === 'PR-INT-11',
  )
  assert.equal(INTELLIGENCE_RUNTIME_META.recommendation, true)
  assert.equal(INTELLIGENCE_RUNTIME_META.signalFamilies, true)
  assert.equal(INTELLIGENCE_RUNTIME_META.signalFamiliesB, true)
  assert.equal(INTELLIGENCE_RUNTIME_META.ai, false)
  assert.equal(INTELLIGENCE_RUNTIME_META.learningEngine, false)
  assert.equal(INTELLIGENCE_RUNTIME_META.mentorAi, false)
  assert.equal(INTELLIGENCE_RUNTIME_META.wired, true)
  assert.equal(INTELLIGENCE_RUNTIME_META.derivedLifecycle, true)
  assert.equal(KL_INTELLIGENCE_SERVICES.recommendationRuntime, true)
  assert.equal(KL_INTELLIGENCE_SERVICES.signalFamiliesRuntime, true)
  assert.equal(KL_INTELLIGENCE_INTERNAL.recommendationStrategyProvider, true)
  assert.equal(KL_INTELLIGENCE_INTERNAL.ai, false)
  assert.equal(KL_INTELLIGENCE_CONTRACTS.recommendation, true)
  assert.equal(KL_INTELLIGENCE_CONTRACTS.exposesLearningEngine, false)
  console.log('ok — meta Recommendation Runtime (PR-INT-07)')

  const ctx = fixtureContext()
  const runtime = createIntelligenceRuntime({
    assembledContext: createInMemoryAssembledContextPort(ctx),
    interpretationStrategy: createStructuralInterpretationStrategy(),
    signalStrategy: createStructuralSignalStrategy(),
    recommendationStrategy: createStructuralRecommendationStrategy(),
  })

  const interpretation = await runtime.intelligence.interpret({
    intent: 'interpret-structural',
    scope: { workspace_id: 'ws-rec', scope: 'catálogo' },
    assembled_context: ctx,
  })
  const bundle = runtime.signals.buildSignalBundle(interpretation)

  // ── recommend() consome apenas Signal Bundle ──────────────────────────────
  const need: KlRecommendationNeed = {
    intent: 'recommend-structural',
    scope: { workspace_id: 'ws-rec', scope: 'catálogo' },
    signal_bundle: bundle,
  }
  const view = await runtime.recommendation.recommend(need)
  assert.equal(view.scope.workspace_id, 'ws-rec')
  assert.equal(view.empty, false)
  assert.ok(view.recommendations.length >= 1)
  assert.equal(view.metadata.source, 'KlSignalBundleView')
  assert.equal(view.metadata.ai, false)
  assert.equal(view.metadata.learning_engine, false)
  assert.equal(view.metadata.mentor_ai, false)
  assert.equal(view.metadata.natural_language, false)
  assert.equal(view.metadata.persists_outcomes, false)
  console.log('ok — recommend() → KlRecommendationView')

  // ── Estrutura dos itens ───────────────────────────────────────────────────
  for (const item of view.recommendations) {
    assert.ok(
      [
        'prioritize',
        'address_weakness',
        'reinforce',
        'follow_ranking',
        'improve_grounding',
      ].includes(item.recommendation_type),
    )
    assert.equal(typeof item.recommendation_reason, 'string')
    assert.ok(Array.isArray(item.supporting_signals))
    assert.ok(
      ['none', 'low', 'medium', 'high'].includes(item.confidence),
    )
    assert.ok(isObject(item.metadata))
    assert.equal(item.metadata.ai, false)
    // Sem prosa / NL livre nos campos canônicos
    assert.doesNotMatch(item.recommendation_type, /\s/)
    assert.doesNotMatch(item.recommendation_reason, /\s/)
  }
  console.log('ok — estrutura KlRecommendationItem (sem NL)')

  // ── evaluateSignals + buildRecommendations ────────────────────────────────
  const evaluation = runtime.recommendation.evaluateSignals(bundle)
  assert.equal(evaluation.empty, false)
  assert.equal(evaluation.metadata.source, 'KlSignalBundleView')
  assert.equal(evaluation.family_counts.priority, bundle.priority.length)
  assert.equal(evaluation.family_counts.weakness, bundle.weakness.length)
  assert.equal(evaluation.family_counts.review, bundle.review.length)
  assert.equal(evaluation.priority_keys.length, bundle.priority.length)

  const rebuilt = runtime.recommendation.buildRecommendations(evaluation, need)
  assert.deepEqual(rebuilt, view)
  console.log('ok — evaluateSignals → buildRecommendations consistente')

  // ── Consistência com supporting_signals ───────────────────────────────────
  const allSignalKeys = new Set([
    ...bundle.evidence.map((s) => s.signal_key),
    ...bundle.confidence.map((s) => s.signal_key),
    ...bundle.ranking.map((s) => s.signal_key),
    ...bundle.priority.map((s) => s.signal_key),
    ...bundle.weakness.map((s) => s.signal_key),
    ...bundle.review.map((s) => s.signal_key),
  ])
  for (const item of view.recommendations) {
    for (const key of item.supporting_signals) {
      assert.ok(
        allSignalKeys.has(key),
        `supporting_signal deve existir no bundle: ${key}`,
      )
    }
  }
  const prioritizeCount = view.recommendations.filter(
    (r) => r.recommendation_type === 'prioritize',
  ).length
  assert.equal(prioritizeCount, bundle.priority.length)
  console.log('ok — recomendações consistentes com Signal Bundle')

  // ── Determinismo ──────────────────────────────────────────────────────────
  const again = await runtime.recommendation.recommend(need)
  assert.deepEqual(again, view)
  assert.deepEqual(
    runtime.recommendation.evaluateSignals(bundle),
    evaluation,
  )
  assert.deepEqual(
    runtime.recommendation.buildRecommendations(evaluation, need),
    view,
  )
  console.log('ok — Recommendation determinística')

  // ── signal_bundle obrigatório ─────────────────────────────────────────────
  await assert.rejects(
    () =>
      runtime.recommendation.recommend({
        intent: 'x',
        scope: { workspace_id: 'ws-rec', scope: null },
      } as KlRecommendationNeed),
    (err: unknown) =>
      err instanceof KlIntelligenceError && err.code === 'INVALID_INPUT',
  )
  console.log('ok — signal_bundle obrigatório')

  // ── Bundle vazio → Recommendation vazia ───────────────────────────────────
  const emptyRuntime = createIntelligenceRuntime({
    assembledContext: createInMemoryAssembledContextPort(
      createEmptyAssembledContext({ workspace_id: 'ws-empty-rec', scope: null }),
    ),
  })
  const emptyView = await emptyRuntime.intelligence.interpret({
    intent: 'empty',
    scope: { workspace_id: 'ws-empty-rec', scope: null },
  })
  const emptyBundle = emptyRuntime.signals.buildSignalBundle(emptyView)
  const emptyRec = await emptyRuntime.recommendation.recommend({
    intent: 'empty-rec',
    scope: { workspace_id: 'ws-empty-rec', scope: null },
    signal_bundle: emptyBundle,
  })
  assert.equal(emptyBundle.empty, true)
  assert.equal(emptyRec.empty, true)
  assert.equal(emptyRec.recommendations.length, 0)
  console.log('ok — SignalBundle.empty → RecommendationView.empty')

  // ── Ausência de IA / LE / Outcomes persistidos ────────────────────────────
  assert.equal(view.metadata.ai, false)
  assert.equal(view.metadata.learning_engine, false)
  assert.equal(view.metadata.mentor_ai, false)
  assert.equal(view.metadata.persists_outcomes, false)
  assert.equal('assembled_context' in need, false)
  console.log('ok — sem IA / LE / Mentor / Outcomes persistidos')

  // ── Isolamento arquitetural ───────────────────────────────────────────────
  const recCoreFiles = [
    'knowledge_layer/intelligence/services/recommendation.service.ts',
    'knowledge_layer/intelligence/ports/recommendation.port.ts',
    'knowledge_layer/intelligence/internal/recommendation-strategy.provider.ts',
  ]
  for (const file of recCoreFiles) {
    const src = stripComments(read(file))
    assert.doesNotMatch(
      src,
      /from\s+['"](?:\.\.\/)+(?:core|processing|repositories|search)/,
      `sem import search/core: ${file}`,
    )
    assert.doesNotMatch(src, /kl_core|kl_search|createClient|\.from\(/i)
    assert.doesNotMatch(
      src,
      /\b(openai|llm|prompt|embed\(|cosine|bm25|mastery|spaced.?repetition)\b/i,
      `sem IA/LE: ${file}`,
    )
    assert.doesNotMatch(src, /from\s+['"]@\/learning_engine/)
    assert.doesNotMatch(
      src,
      /AssembledContextPort|KlAssembledContextView|assembled_context\s*:/,
      `Recommendation não consome Assembled Context: ${file}`,
    )
    assert.doesNotMatch(
      src,
      /KlInterpretationView/,
      `Recommendation consome Signal Bundle, não InterpretationView direto: ${file}`,
    )
  }

  const recSrc = stripComments(
    read('knowledge_layer/intelligence/services/recommendation.service.ts'),
  )
  assert.match(recSrc, /evaluateSignals/)
  assert.match(recSrc, /buildRecommendations/)
  assert.match(recSrc, /KlSignalBundleView/)

  const factorySrc = stripComments(
    read('knowledge_layer/intelligence/factories/create-intelligence-runtime.ts'),
  )
  assert.match(factorySrc, /createRecommendationService\(\{/)
  assert.match(factorySrc, /recommendationStrategy/)
  assert.doesNotMatch(
    factorySrc,
    /from\s+['"](?:\.\.\/)+(?:core|processing|repositories|search)/,
  )
  assert.doesNotMatch(factorySrc, /kl_core|kl_search|createClient/)

  const foundationMeta = read('knowledge_layer/services/runtime-meta.ts')
  assert.match(foundationMeta, /foundation-runtime-complete/)
  assert.doesNotMatch(foundationMeta, /intelligence-runtime|recommendation/)

  const searchMeta = read('knowledge_layer/search/runtime-meta.ts')
  assert.match(searchMeta, /search-runtime-complete/)
  assert.doesNotMatch(searchMeta, /intelligence-runtime|recommendation/)

  // PR-INT-09: thin Recommendation sobe ao barrel; runtime Intelligence permanece interno.
  const publicBarrel = stripComments(read('knowledge_layer/index.ts'))
  assert.doesNotMatch(publicBarrel, /from\s+['"]\.\/intelligence/)
  assert.match(publicBarrel, /\bRecommendationServicePort\b/)
  assert.match(publicBarrel, /\bcreateRecommendationService\b/)
  assert.match(publicBarrel, /\bKlRecommendationView\b/)
  assert.doesNotMatch(publicBarrel, /\bcreateIntelligenceRuntime\b/)

  const migrations = readdirSync(join(root, 'supabase/migrations'))
  assert.ok(
    !migrations.some((n) => /pr.?int.?07|recommendation.?runtime/i.test(n)),
    'PR-INT-07 não adiciona migration DDL',
  )
  console.log('ok — isolamento runtime; Foundation/Search/API pública intactas')

  // sanity: bundle tipado permanece KlSignalBundleView
  const typedBundle: KlSignalBundleView = bundle
  assert.equal(typeof typedBundle.empty, 'boolean')

  const packageJson = read('package.json')
  assert.match(packageJson, /"test:kl-intelligence-recommendation"/)
  console.log(
    'ok — kl-intelligence-recommendation (PR-INT-07) — AT-INT-06 / Recommendation Runtime',
  )
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
