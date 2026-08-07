/**
 * PR-INT-06 — Signal Families B (Priority · Weakness · Review).
 * AT-INT-05 — Sinais B do KlInterpretationView · famílias independentes · determinismo · isolamento.
 *
 * Valida:
 * - geração determinística de Priority / Weakness / Review
 * - independência entre famílias
 * - ausência de Recommendation
 * - ausência de IA
 * - KlSignalBundleView completo e consistente (A + B)
 * - isolamento arquitetural (sem search/ / kl_core / kl_search)
 *
 * Executar: npm run test:kl-intelligence-signals-b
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

function fixtureContext(workspace = 'ws-sig-b'): KlAssembledContextView {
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
    INTELLIGENCE_RUNTIME_META.phase === 'PR-INT-06' ||
      INTELLIGENCE_RUNTIME_META.phase === 'PR-INT-07' ||
      INTELLIGENCE_RUNTIME_META.phase === 'PR-INT-08' ||
      INTELLIGENCE_RUNTIME_META.phase === 'PR-INT-09' ||
      INTELLIGENCE_RUNTIME_META.phase === 'PR-INT-10' ||
      INTELLIGENCE_RUNTIME_META.phase === 'PR-INT-11',
  )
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
  console.log('ok — meta Signal Families B (preservado em PR-INT-07)')

  const ctx = fixtureContext()
  const runtime = createIntelligenceRuntime({
    assembledContext: createInMemoryAssembledContextPort(ctx),
    interpretationStrategy: createStructuralInterpretationStrategy(),
    signalStrategy: createStructuralSignalStrategy(),
  })

  const interpretation = await runtime.intelligence.interpret({
    intent: 'interpret-structural',
    scope: { workspace_id: 'ws-sig-b', scope: 'catálogo' },
    assembled_context: ctx,
  })

  // ── Bundle completo A + B ─────────────────────────────────────────────────
  const bundle = runtime.signals.buildSignalBundle(interpretation)
  assert.equal(bundle.scope.workspace_id, 'ws-sig-b')
  assert.equal(bundle.empty, false)
  assert.ok(Array.isArray(bundle.evidence))
  assert.ok(Array.isArray(bundle.confidence))
  assert.ok(Array.isArray(bundle.ranking))
  assert.ok(Array.isArray(bundle.priority))
  assert.ok(Array.isArray(bundle.weakness))
  assert.ok(Array.isArray(bundle.review))
  assert.ok(bundle.evidence.length >= 1)
  assert.ok(bundle.confidence.length === 1)
  assert.ok(bundle.ranking.length >= 1)
  assert.ok(bundle.priority.length >= 1)
  assert.ok(bundle.review.length >= 1)
  assert.equal(bundle.metadata.source, 'KlInterpretationView')
  assert.equal(bundle.metadata.recommendation, false)
  assert.equal(bundle.metadata.priority, true)
  assert.equal(bundle.metadata.weakness, true)
  assert.equal(bundle.metadata.review, true)
  assert.equal(bundle.metadata.ai, false)
  assert.equal(bundle.metadata.priority_count, bundle.priority.length)
  assert.equal(bundle.metadata.weakness_count, bundle.weakness.length)
  assert.equal(bundle.metadata.review_count, bundle.review.length)
  console.log('ok — KlSignalBundleView completo (A + B)')

  // ── Famílias independentes ────────────────────────────────────────────────
  const priority = runtime.signals.buildPrioritySignals(interpretation)
  const weakness = runtime.signals.buildWeaknessSignals(interpretation)
  const review = runtime.signals.buildReviewSignals(interpretation)
  assert.deepEqual(priority, bundle.priority)
  assert.deepEqual(weakness, bundle.weakness)
  assert.deepEqual(review, bundle.review)

  const conceptsOnly: KlInterpretationView = {
    ...interpretation,
    evidence: [],
    relations: [],
    references: [],
  }
  const priorityAlt = runtime.signals.buildPrioritySignals(conceptsOnly)
  assert.ok(priorityAlt.length === interpretation.concepts.length)
  assert.ok(
    runtime.signals.buildReviewSignals(conceptsOnly).length === 0,
    'review independente — sem evidence → vazio',
  )
  assert.ok(
    runtime.signals.buildWeaknessSignals(conceptsOnly).length >= 1,
    'weakness independente — concepts sem evidence → lacunas',
  )

  const viaPriorityPort = await runtime.priority.prioritize(interpretation)
  const viaWeaknessPort = await runtime.weakness.detect(interpretation)
  const viaReviewPort = await runtime.review.review(interpretation)
  assert.deepEqual(viaPriorityPort, priority)
  assert.deepEqual(viaWeaknessPort, weakness)
  assert.deepEqual(viaReviewPort, review)
  console.log('ok — famílias B independentes + facades Priority/Weakness/Review')

  // ── Determinismo ──────────────────────────────────────────────────────────
  const again = runtime.signals.buildSignalBundle(interpretation)
  assert.deepEqual(again, bundle)
  assert.deepEqual(
    runtime.signals.buildPrioritySignals(interpretation),
    priority,
  )
  assert.deepEqual(
    runtime.signals.buildWeaknessSignals(interpretation),
    weakness,
  )
  assert.deepEqual(runtime.signals.buildReviewSignals(interpretation), review)
  console.log('ok — sinais B determinísticos')

  // ── Estrutura das famílias B ───────────────────────────────────────────────
  for (const sig of priority) {
    assert.equal(sig.signal_family, 'SIG.PRIORITY')
    assert.ok(sig.signal_key.startsWith('SIG.PRIORITY:'))
    assert.ok(sig.priority_rank >= 1)
    assert.equal(typeof sig.concept_key, 'string')
    assert.equal(typeof sig.evidence_density, 'number')
    assert.equal('recommendation' in sig, false)
  }
  for (const sig of weakness) {
    assert.equal(sig.signal_family, 'SIG.WEAKNESS')
    assert.ok(sig.signal_key.startsWith('SIG.WEAKNESS:'))
    assert.ok(
      [
        'missing_evidence',
        'missing_anchor',
        'ungrounded_reference',
        'sparse_relations',
      ].includes(sig.kind),
    )
    assert.ok(sig.anchors.length >= 1)
  }
  for (const sig of review) {
    assert.equal(sig.signal_family, 'SIG.REVIEW')
    assert.ok(sig.signal_key.startsWith('SIG.REVIEW:'))
    assert.ok(sig.anchors.length >= 2)
    assert.equal(typeof sig.concept_key, 'string')
  }
  console.log('ok — estrutura Priority / Weakness / Review')

  // ── Ausência de Recommendation / Outcomes / IA ────────────────────────────
  assert.equal('recommendations' in bundle, false)
  assert.equal('outcomes' in bundle, false)
  assert.equal(bundle.metadata.recommendation, false)
  assert.equal(bundle.metadata.ai, false)
  console.log('ok — sem Recommendation / Outcomes / IA')

  // ── Interpretation vazia ──────────────────────────────────────────────────
  const emptyRuntime = createIntelligenceRuntime({
    assembledContext: createInMemoryAssembledContextPort(
      createEmptyAssembledContext({ workspace_id: 'ws-empty-b', scope: null }),
    ),
  })
  const emptyView = await emptyRuntime.intelligence.interpret({
    intent: 'empty',
    scope: { workspace_id: 'ws-empty-b', scope: null },
  })
  const emptyBundle = emptyRuntime.signals.buildSignalBundle(emptyView)
  assert.equal(emptyBundle.empty, true)
  assert.equal(emptyBundle.priority.length, 0)
  assert.equal(emptyBundle.weakness.length, 0)
  assert.equal(emptyBundle.review.length, 0)
  assert.equal(emptyBundle.evidence.length, 0)
  assert.equal(emptyBundle.ranking.length, 0)
  console.log('ok — InterpretationView.empty → SignalBundle B vazio')

  // ── Signals B não embutem Recommendation; recommend via Bundle ────────────
  const need = {
    intent: 'x',
    scope: { workspace_id: 'ws-sig-b', scope: null as string | null },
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
  console.log('ok — Signals B sem Recommendation embutida; recommend via Bundle')

  // ── Isolamento arquitetural ───────────────────────────────────────────────
  const signalCoreFiles = [
    'knowledge_layer/intelligence/services/signals.service.ts',
    'knowledge_layer/intelligence/services/priority.service.ts',
    'knowledge_layer/intelligence/services/weakness.service.ts',
    'knowledge_layer/intelligence/services/review.service.ts',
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
      `Signals B não consomem Assembled Context: ${file}`,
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
  assert.match(signalsSrc, /buildPrioritySignals/)
  assert.match(signalsSrc, /buildWeaknessSignals/)
  assert.match(signalsSrc, /buildReviewSignals/)

  const factorySrc = stripComments(
    read('knowledge_layer/intelligence/factories/create-intelligence-runtime.ts'),
  )
  assert.doesNotMatch(
    factorySrc,
    /from\s+['"](?:\.\.\/)+(?:core|processing|repositories|search)/,
  )
  assert.doesNotMatch(factorySrc, /kl_core|kl_search|createClient/)
  assert.match(factorySrc, /createPriorityService\(\{\s*signals/)
  assert.match(factorySrc, /createWeaknessService\(\{\s*signals/)
  assert.match(factorySrc, /createReviewService\(\{\s*signals/)

  const foundationMeta = read('knowledge_layer/services/runtime-meta.ts')
  assert.match(foundationMeta, /foundation-runtime-complete/)
  assert.doesNotMatch(foundationMeta, /intelligence-runtime|signalFamilies/)

  const searchMeta = read('knowledge_layer/search/runtime-meta.ts')
  assert.match(searchMeta, /search-runtime-complete/)
  assert.doesNotMatch(searchMeta, /intelligence-runtime|signalFamilies/)

  const publicBarrel = stripComments(read('knowledge_layer/index.ts'))
  // PR-INT-09: DTOs de sinal sobem ao barrel; SignalsService permanece interno.
  assert.doesNotMatch(publicBarrel, /from\s+['"]\.\/intelligence/)
  assert.match(publicBarrel, /\bKlSignalBundleView\b/)
  assert.match(publicBarrel, /\bKlPriorityView\b/)
  assert.doesNotMatch(
    publicBarrel,
    /\b(SignalsServicePort|createSignalsService)\b/,
  )

  const migrations = readdirSync(join(root, 'supabase/migrations'))
  assert.ok(
    !migrations.some((n) => /pr.?int.?06|signal.?famil/i.test(n)),
    'PR-INT-06 não adiciona migration DDL',
  )
  console.log('ok — isolamento runtime; Foundation/Search/API pública intactas')

  const packageJson = read('package.json')
  assert.match(packageJson, /"test:kl-intelligence-signals-b"/)
  console.log(
    'ok — kl-intelligence-signals-b (PR-INT-06) — AT-INT-05 / Signal Families B',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
