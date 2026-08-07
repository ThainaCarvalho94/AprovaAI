/**
 * PR-INT-05 — Signal Families Runtime (Evidence · Confidence · Ranking).
 * AT-INT-04 — Sinais do KlInterpretationView · famílias independentes · determinismo · isolamento.
 *
 * Valida:
 * - sinais derivados exclusivamente do KlInterpretationView
 * - famílias independentes (Evidence / Confidence / Ranking)
 * - determinismo
 * - ausência de Recommendation / IA
 * - isolamento arquitetural (sem search/ / kl_core / kl_search)
 * Families B validadas em AT-INT-05 (PR-INT-06).
 *
 * Executar: npm run test:kl-intelligence-signals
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
  createStructuralSignalStrategy,
  INTELLIGENCE_RUNTIME_META,
  KlIntelligenceError,
  KL_INTELLIGENCE_CONTRACTS,
  KL_INTELLIGENCE_INTERNAL,
  KL_INTELLIGENCE_SERVICES,
  type KlAssembledContextView,
  type KlInterpretationView,
} from '../intelligence'

const root = join(process.cwd())

function read(rel: string) {
  return readFileSync(join(root, rel), 'utf8')
}

function stripComments(src: string) {
  return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')
}

function fixtureContext(workspace = 'ws-sig'): KlAssembledContextView {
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
    INTELLIGENCE_RUNTIME_META.phase === 'PR-INT-05' ||
      INTELLIGENCE_RUNTIME_META.phase === 'PR-INT-06' ||
      INTELLIGENCE_RUNTIME_META.phase === 'PR-INT-07' ||
      INTELLIGENCE_RUNTIME_META.phase === 'PR-INT-08' ||
      INTELLIGENCE_RUNTIME_META.phase === 'PR-INT-09' ||
      INTELLIGENCE_RUNTIME_META.phase === 'PR-INT-10' ||
      INTELLIGENCE_RUNTIME_META.phase === 'PR-INT-11',
  )
  assert.equal(INTELLIGENCE_RUNTIME_META.interpretation, true)
  assert.equal(INTELLIGENCE_RUNTIME_META.organizational, true)
  assert.equal(INTELLIGENCE_RUNTIME_META.signalFamilies, true)
  assert.equal(INTELLIGENCE_RUNTIME_META.signalFamiliesB, true)
  assert.equal(INTELLIGENCE_RUNTIME_META.recommendation, true)
  assert.equal(INTELLIGENCE_RUNTIME_META.ai, false)
  assert.equal(INTELLIGENCE_RUNTIME_META.learningEngine, false)
  assert.equal(INTELLIGENCE_RUNTIME_META.mentorAi, false)
  assert.equal(INTELLIGENCE_RUNTIME_META.wired, true)
  assert.equal(KL_INTELLIGENCE_SERVICES.signalFamiliesRuntime, true)
  assert.equal(KL_INTELLIGENCE_SERVICES.signalFamiliesBRuntime, true)
  assert.equal(KL_INTELLIGENCE_SERVICES.recommendationRuntime, true)
  assert.equal(KL_INTELLIGENCE_INTERNAL.signalStrategyProvider, true)
  assert.equal(KL_INTELLIGENCE_INTERNAL.ai, false)
  assert.equal(KL_INTELLIGENCE_CONTRACTS.signalFamilies, true)
  assert.equal(KL_INTELLIGENCE_CONTRACTS.signalFamiliesB, true)
  assert.equal(KL_INTELLIGENCE_CONTRACTS.recommendation, true)
  console.log('ok — meta Signal Families A (preservado em PR-INT-07)')

  const ctx = fixtureContext()
  const runtime = createIntelligenceRuntime({
    assembledContext: createInMemoryAssembledContextPort(ctx),
    interpretationStrategy: createStructuralInterpretationStrategy(),
    signalStrategy: createStructuralSignalStrategy(),
  })

  const interpretation = await runtime.intelligence.interpret({
    intent: 'interpret-structural',
    scope: { workspace_id: 'ws-sig', scope: 'catálogo' },
    assembled_context: ctx,
  })

  // ── Entrada exclusiva via KlInterpretationView ────────────────────────────
  const bundle = runtime.signals.buildSignalBundle(interpretation)
  assert.equal(bundle.scope.workspace_id, 'ws-sig')
  assert.equal(bundle.empty, false)
  assert.ok(bundle.evidence.length >= 1)
  assert.ok(bundle.confidence.length === 1)
  assert.ok(bundle.ranking.length >= 1)
  assert.equal(bundle.metadata.source, 'KlInterpretationView')
  assert.equal(bundle.metadata.recommendation, false)
  assert.equal(bundle.metadata.ai, false)
  assert.ok(Array.isArray(bundle.priority))
  assert.ok(Array.isArray(bundle.weakness))
  assert.ok(Array.isArray(bundle.review))
  console.log('ok — buildSignalBundle a partir de KlInterpretationView')

  // ── Famílias independentes ────────────────────────────────────────────────
  const evidence = runtime.signals.buildEvidenceSignals(interpretation)
  const confidence = runtime.signals.buildConfidenceSignals(interpretation)
  const ranking = runtime.signals.buildRankingSignals(interpretation)
  assert.deepEqual(evidence, bundle.evidence)
  assert.deepEqual(confidence, bundle.confidence)
  assert.deepEqual(ranking, bundle.ranking)

  const evidenceOnly: KlInterpretationView = {
    ...interpretation,
    concepts: [],
    relations: [],
  }
  const evidenceAlt = runtime.signals.buildEvidenceSignals(evidenceOnly)
  assert.deepEqual(evidenceAlt, evidence)
  assert.ok(
    runtime.signals.buildRankingSignals(evidenceOnly).length === 0,
    'ranking independente — sem concepts → vazio',
  )

  const viaEvidencePort = await runtime.evidence.evidence(interpretation)
  const viaConfidencePort = await runtime.confidence.assess(interpretation)
  const viaRankingPort = await runtime.ranking.rank(interpretation)
  assert.deepEqual(viaEvidencePort, evidence)
  assert.deepEqual(viaConfidencePort, confidence)
  assert.deepEqual(viaRankingPort, ranking)
  console.log('ok — famílias independentes + facades Evidence/Confidence/Ranking')

  // ── Determinismo ──────────────────────────────────────────────────────────
  const again = runtime.signals.buildSignalBundle(interpretation)
  assert.deepEqual(again, bundle)
  assert.deepEqual(
    runtime.signals.buildEvidenceSignals(interpretation),
    evidence,
  )
  assert.deepEqual(
    runtime.signals.buildConfidenceSignals(interpretation),
    confidence,
  )
  assert.deepEqual(runtime.signals.buildRankingSignals(interpretation), ranking)
  console.log('ok — sinais determinísticos')

  // ── Estrutura das famílias ─────────────────────────────────────────────────
  for (const sig of evidence) {
    assert.equal(sig.signal_family, 'SIG.EVIDENCE')
    assert.ok(sig.signal_key.startsWith('SIG.EVIDENCE:'))
    assert.ok(sig.anchors.length >= 2)
    assert.equal('recommendation' in sig, false)
    assert.equal('priority' in sig, false)
  }
  assert.equal(confidence[0]?.signal_family, 'SIG.CONFIDENCE')
  assert.ok(
    ['none', 'low', 'medium', 'high'].includes(confidence[0]?.band ?? ''),
  )
  assert.equal(confidence[0]?.grounded, true)
  for (const sig of ranking) {
    assert.equal(sig.signal_family, 'SIG.RANKING')
    assert.ok(sig.rank >= 1)
    assert.equal(typeof sig.concept_key, 'string')
  }
  console.log('ok — estrutura Evidence / Confidence / Ranking')

  // ── Ausência de Recommendation / IA (Families B = AT-INT-05) ──────────────
  assert.equal('recommendations' in bundle, false)
  assert.equal(bundle.metadata.recommendation, false)
  assert.equal(bundle.metadata.ai, false)
  console.log('ok — sem Recommendation / IA')

  // ── Interpretation vazia ──────────────────────────────────────────────────
  const emptyRuntime = createIntelligenceRuntime({
    assembledContext: createInMemoryAssembledContextPort(
      createEmptyAssembledContext({ workspace_id: 'ws-empty', scope: null }),
    ),
  })
  const emptyView = await emptyRuntime.intelligence.interpret({
    intent: 'empty',
    scope: { workspace_id: 'ws-empty', scope: null },
  })
  const emptyBundle = emptyRuntime.signals.buildSignalBundle(emptyView)
  assert.equal(emptyBundle.empty, true)
  assert.equal(emptyBundle.evidence.length, 0)
  assert.equal(emptyBundle.ranking.length, 0)
  assert.equal(emptyBundle.confidence[0]?.band, 'none')
  console.log('ok — InterpretationView.empty → SignalBundle.empty')

  // ── Signals não embutem Recommendation; recommend exige signal_bundle ─────
  const need = {
    intent: 'x',
    scope: { workspace_id: 'ws-sig', scope: null as string | null },
  }
  await assert.rejects(
    () => runtime.recommendation.recommend(need as never),
    (err: unknown) =>
      err instanceof KlIntelligenceError && err.code === 'INVALID_INPUT',
  )
  const recFromBundle = await runtime.recommendation.recommend({
    ...need,
    signal_bundle: bundle,
  })
  assert.equal(recFromBundle.metadata.source, 'KlSignalBundleView')
  assert.ok(recFromBundle.recommendations.length >= 1)
  console.log('ok — Signals sem Recommendation embutida; recommend via Bundle')

  // ── Isolamento arquitetural ───────────────────────────────────────────────
  const signalCoreFiles = [
    'knowledge_layer/intelligence/services/signals.service.ts',
    'knowledge_layer/intelligence/services/evidence.service.ts',
    'knowledge_layer/intelligence/services/confidence.service.ts',
    'knowledge_layer/intelligence/services/ranking.service.ts',
    'knowledge_layer/intelligence/internal/signal-strategy.provider.ts',
  ]
  for (const file of signalCoreFiles) {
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
      `Signals não consomem Assembled Context: ${file}`,
    )
  }

  const signalsSrc = stripComments(
    read('knowledge_layer/intelligence/services/signals.service.ts'),
  )
  assert.doesNotMatch(
    signalsSrc,
    /\b(recommend\s*\()/,
    'SignalsService sem API Recommendation',
  )

  const factorySrc = stripComments(
    read('knowledge_layer/intelligence/factories/create-intelligence-runtime.ts'),
  )
  assert.doesNotMatch(
    factorySrc,
    /from\s+['"](?:\.\.\/)+(?:core|processing|repositories|search)/,
  )
  assert.doesNotMatch(factorySrc, /kl_core|kl_search|createClient/)

  const foundationMeta = read('knowledge_layer/services/runtime-meta.ts')
  assert.match(foundationMeta, /foundation-runtime-complete/)
  assert.doesNotMatch(foundationMeta, /intelligence-runtime|signalFamilies/)

  const searchMeta = read('knowledge_layer/search/runtime-meta.ts')
  assert.match(searchMeta, /search-runtime-complete/)
  assert.doesNotMatch(searchMeta, /intelligence-runtime|signalFamilies/)

  const publicBarrel = stripComments(read('knowledge_layer/index.ts'))
  // PR-INT-09: KlSignalBundleView sobe ao barrel; SignalsService permanece interno.
  assert.doesNotMatch(publicBarrel, /from\s+['"]\.\/intelligence/)
  assert.match(publicBarrel, /\bKlSignalBundleView\b/)
  assert.doesNotMatch(
    publicBarrel,
    /\b(SignalsServicePort|createSignalsService)\b/,
  )

  const migrations = readdirSync(join(root, 'supabase/migrations'))
  assert.ok(
    !migrations.some((n) => /pr.?int.?05|signal.?famil/i.test(n)),
    'PR-INT-05 não adiciona migration DDL',
  )
  console.log('ok — isolamento runtime; Foundation/Search/API pública intactas')

  const packageJson = read('package.json')
  assert.match(packageJson, /"test:kl-intelligence-signals"/)
  console.log(
    'ok — kl-intelligence-signals (AT-INT-04) — Signal Families A preservadas',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
