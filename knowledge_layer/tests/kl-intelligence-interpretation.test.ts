/**
 * PR-INT-04 — Assembled Context Port & Interpretation Core.
 * AT-INT-03 — Interpretation determinística · Assembled Context only · isolamento.
 *
 * Valida:
 * - entrada exclusiva via Assembled Context (need ou AssembledContextPort)
 * - interpretação determinística (normalize → extract → build)
 * - referências canônicas preservadas
 * - nenhuma recomendação / prioridade / Signals / IA
 * - isolamento arquitetural (sem search/ / kl_core / kl_search)
 *
 * Executar: npm run test:kl-intelligence-interpretation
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
  INTELLIGENCE_RUNTIME_META,
  KlIntelligenceError,
  KL_INTELLIGENCE_CONTRACTS,
  KL_INTELLIGENCE_INTERNAL,
  KL_INTELLIGENCE_SERVICES,
  type KlAssembledContextView,
} from '../intelligence'

const root = join(process.cwd())

function read(rel: string) {
  return readFileSync(join(root, rel), 'utf8')
}

function stripComments(src: string) {
  return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')
}

function fixtureContext(workspace = 'ws-int'): KlAssembledContextView {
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
    INTELLIGENCE_RUNTIME_META.phase === 'PR-INT-04' ||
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
  assert.equal(INTELLIGENCE_RUNTIME_META.recommendation, true)
  assert.equal(INTELLIGENCE_RUNTIME_META.signalFamilies, true)
  assert.equal(INTELLIGENCE_RUNTIME_META.ai, false)
  assert.equal(INTELLIGENCE_RUNTIME_META.learningEngine, false)
  assert.equal(INTELLIGENCE_RUNTIME_META.mentorAi, false)
  assert.equal(INTELLIGENCE_RUNTIME_META.wired, true)
  assert.equal(KL_INTELLIGENCE_SERVICES.intelligenceRuntime, true)
  assert.equal(KL_INTELLIGENCE_SERVICES.recommendationRuntime, true)
  assert.equal(KL_INTELLIGENCE_SERVICES.signalFamiliesRuntime, true)
  assert.equal(KL_INTELLIGENCE_INTERNAL.assembledContextPort, true)
  assert.equal(KL_INTELLIGENCE_INTERNAL.interpretationStrategyProvider, true)
  assert.equal(KL_INTELLIGENCE_INTERNAL.ai, false)
  assert.equal(KL_INTELLIGENCE_CONTRACTS.interpretation, true)
  assert.equal(KL_INTELLIGENCE_CONTRACTS.recommendation, true)
  assert.equal(KL_INTELLIGENCE_CONTRACTS.signalFamilies, true)
  assert.equal(KL_INTELLIGENCE_CONTRACTS.exposesAssembledContext, false)
  console.log('ok — meta Interpretation Core (preservado em PR-INT-07)')

  const ctx = fixtureContext()
  const port = createInMemoryAssembledContextPort(ctx)
  const runtime = createIntelligenceRuntime({
    assembledContext: port,
    interpretationStrategy: createStructuralInterpretationStrategy(),
  })
  const intel = runtime.intelligence
  const need = {
    intent: 'interpret-structural',
    scope: { workspace_id: 'ws-int', scope: 'catálogo' as string | null },
  }

  // ── Entrada exclusiva via Assembled Context (port) ────────────────────────
  const viewViaPort = await intel.interpret(need)
  assert.equal(viewViaPort.empty, false)
  assert.equal(viewViaPort.scope.workspace_id, 'ws-int')
  assert.ok(viewViaPort.concepts.length >= 1)
  assert.ok(viewViaPort.references.length >= 2)
  assert.ok(viewViaPort.evidence.length >= 1)
  assert.ok(viewViaPort.relations.length >= 1)
  console.log('ok — interpret via AssembledContextPort')

  // ── Entrada via need.assembled_context (KS pré-monta) ─────────────────────
  const viewViaNeed = await intel.interpret({
    ...need,
    assembled_context: ctx,
  })
  assert.deepEqual(viewViaNeed.concepts, viewViaPort.concepts)
  assert.deepEqual(viewViaNeed.references, viewViaPort.references)
  assert.deepEqual(viewViaNeed.relations, viewViaPort.relations)
  assert.deepEqual(viewViaNeed.evidence, viewViaPort.evidence)
  console.log('ok — interpret via need.assembled_context (equivalente)')

  // ── Determinismo ──────────────────────────────────────────────────────────
  const again = await intel.interpret(need)
  assert.deepEqual(again, viewViaPort)
  const normalized = intel.normalize(ctx)
  const extracted = intel.extractKnowledge(normalized)
  const built = intel.buildInterpretation(extracted, need)
  assert.deepEqual(built.concepts, viewViaPort.concepts)
  assert.deepEqual(built.references, viewViaPort.references)
  assert.deepEqual(built.relations, viewViaPort.relations)
  assert.deepEqual(built.evidence, viewViaPort.evidence)
  console.log('ok — interpretação determinística (normalize/extract/build)')

  // ── Referências canônicas preservadas ─────────────────────────────────────
  const refIds = new Set(
    viewViaPort.references.map(
      (r) => `${r.document_id}:${r.version_id}:${r.chunk_id}`,
    ),
  )
  assert.ok(refIds.has('doc-1:ver-1:chk-1'))
  assert.ok(refIds.has('doc-1:ver-1:chk-2'))
  for (const ref of viewViaPort.references) {
    assert.equal(typeof ref.chunk_id, 'string')
    assert.equal(typeof ref.version_id, 'string')
    assert.equal(typeof ref.document_id, 'string')
  }
  console.log('ok — referências canônicas preservadas')

  // ── Sem recomendação / prioridade / signals / IA ──────────────────────────
  assert.equal('signals' in viewViaPort, false)
  assert.equal('recommendations' in viewViaPort, false)
  assert.equal('priority' in viewViaPort, false)
  assert.equal('rank' in viewViaPort, false)
  assert.equal(viewViaPort.metadata.signals, false)
  assert.equal(viewViaPort.metadata.recommendation, false)
  assert.equal(viewViaPort.metadata.ranking, false)
  assert.equal(viewViaPort.metadata.priority, false)
  assert.equal(viewViaPort.metadata.ai, false)
  console.log('ok — sem Signals / Recommendation / Ranking / prioridade / IA')

  // ── Contexto vazio ────────────────────────────────────────────────────────
  const emptyRuntime = createIntelligenceRuntime({
    assembledContext: createInMemoryAssembledContextPort(),
  })
  const emptyView = await emptyRuntime.intelligence.interpret({
    intent: 'empty',
    scope: { workspace_id: 'ws-empty', scope: null },
  })
  assert.equal(emptyView.empty, true)
  assert.equal(emptyView.concepts.length, 0)
  assert.equal(emptyView.references.length, 0)
  assert.deepEqual(
    createEmptyAssembledContext({ workspace_id: 'ws-empty', scope: null }).empty,
    true,
  )
  console.log('ok — contexto vazio → InterpretationView.empty')

  // ── Scope mismatch ────────────────────────────────────────────────────────
  await assert.rejects(
    () =>
      intel.interpret({
        intent: 'bad-scope',
        scope: { workspace_id: 'other-ws', scope: null },
        assembled_context: ctx,
      }),
    (err: unknown) =>
      err instanceof KlIntelligenceError && err.code === 'SCOPE_MISMATCH',
  )
  console.log('ok — SCOPE_MISMATCH enforced')

  // ── Signals + Recommendation wired via Interpretation / Signal Bundle ─────
  await assert.rejects(
    () =>
      runtime.recommendation.recommend({
        intent: 'x',
        scope: need.scope,
      } as never),
    (err: unknown) =>
      err instanceof KlIntelligenceError && err.code === 'INVALID_INPUT',
  )
  const signalBundle = runtime.signals.buildSignalBundle(viewViaPort)
  assert.equal(signalBundle.empty, false)
  assert.ok(signalBundle.evidence.length >= 1)
  assert.deepEqual(
    await runtime.ranking.rank(viewViaPort),
    signalBundle.ranking,
  )
  const recView = await runtime.recommendation.recommend({
    intent: 'x',
    scope: need.scope,
    signal_bundle: signalBundle,
  })
  assert.equal(recView.empty, false)
  assert.ok(recView.recommendations.length >= 1)
  console.log('ok — Signals + Recommendation wired from Interpretation / Bundle')

  // ── Isolamento arquitetural ───────────────────────────────────────────────
  const intFiles = [
    'knowledge_layer/intelligence/services/interpretation.service.ts',
    'knowledge_layer/intelligence/services/intelligence.service.ts',
    'knowledge_layer/intelligence/internal/assembled-context.port.ts',
    'knowledge_layer/intelligence/internal/interpretation-strategy.provider.ts',
    'knowledge_layer/intelligence/factories/create-intelligence-runtime.ts',
  ]
  for (const file of intFiles) {
    const src = stripComments(read(file))
    assert.doesNotMatch(
      src,
      /from\s+['"](?:\.\.\/)+(?:core|processing|repositories|search)/,
      `sem import search/core: ${file}`,
    )
    assert.doesNotMatch(src, /kl_core|kl_search|createClient|\.from\(/i)
    assert.doesNotMatch(
      src,
      /\b(openai|llm|prompt|embed\(|cosine|bm25|recommend|rankBy|mastery)\b/i,
      `sem IA/Recommendation/Ranking: ${file}`,
    )
    assert.doesNotMatch(src, /from\s+['"]@\/learning_engine/)
  }

  const foundationMeta = read('knowledge_layer/services/runtime-meta.ts')
  assert.match(foundationMeta, /foundation-runtime-complete/)
  assert.doesNotMatch(foundationMeta, /intelligence-runtime|interpretation/)

  const searchMeta = read('knowledge_layer/search/runtime-meta.ts')
  assert.match(searchMeta, /search-runtime-complete/)
  assert.doesNotMatch(searchMeta, /intelligence-runtime|interpretation/)

  // PR-INT-09: KlInterpretationView sobe ao barrel; InterpretationService interno não.
  const publicBarrel = stripComments(read('knowledge_layer/index.ts'))
  assert.doesNotMatch(publicBarrel, /from\s+['"]\.\/intelligence/)
  assert.match(publicBarrel, /\bKlInterpretationView\b/)
  assert.doesNotMatch(
    publicBarrel,
    /\b(InterpretationServicePort|createInterpretationService)\b/,
  )

  const migrations = readdirSync(join(root, 'supabase/migrations'))
  assert.ok(
    !migrations.some((n) => /pr.?int.?04|interpretation/i.test(n)),
    'PR-INT-04 não adiciona migration DDL',
  )
  console.log('ok — isolamento runtime; Foundation/Search/API pública intactas')

  const packageJson = read('package.json')
  assert.match(packageJson, /"test:kl-intelligence-interpretation"/)
  console.log(
    'ok — kl-intelligence-interpretation (PR-INT-04) — AT-INT-03 / Interpretation Core',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
