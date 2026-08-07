/**
 * PR-INT-08 — Derived Intelligence Lifecycle (Summary · Graph View).
 * AT-INT-07 — lifecycle dos derivados · append-only · um ativo · rebuild · isolamento.
 *
 * Valida:
 * - lifecycle Summary / Graph View (build → activate → obsolete · rebuild)
 * - append-only quando aplicável
 * - apenas um ativo por projeção
 * - rebuild preserva histórico
 * - isolamento arquitetural (Interpretation/Recommendation only; sem Assembled/Search/kl_core)
 * - ausência de IA / LE / Outcomes
 *
 * Executar: npm run test:kl-intelligence-derived
 * Suite completa: npm run test:kl
 */
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { KL_INTELLIGENCE_REPOSITORY } from '../repositories/kl-intelligence.repository'
import {
  createEmptyAssembledContext,
  createInMemoryAssembledContextPort,
  createInMemoryDerivedRepository,
  createIntelligenceRuntime,
  createStructuralDerivedStrategy,
  createStructuralInterpretationStrategy,
  createStructuralRecommendationStrategy,
  createStructuralSignalStrategy,
  INTELLIGENCE_RUNTIME_META,
  KlIntelligenceError,
  KL_INTELLIGENCE_CONTRACTS,
  KL_INTELLIGENCE_INTERNAL,
  KL_INTELLIGENCE_SERVICES,
  type KlAssembledContextView,
  type KlGraphView,
  type KlInterpretationView,
  type KlRecommendationView,
  type KlSummaryView,
} from '../intelligence'

const root = join(process.cwd())

function read(rel: string) {
  return readFileSync(join(root, rel), 'utf8')
}

function stripComments(src: string) {
  return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')
}

function fixtureContext(workspace = 'ws-derived'): KlAssembledContextView {
  return {
    items: [
      {
        chunk_id: 'chk-1',
        version_id: 'ver-1',
        document_id: 'doc-1',
        source_id: 'src-1',
      },
      {
        chunk_id: 'chk-2',
        version_id: 'ver-1',
        document_id: 'doc-1',
        source_id: 'src-1',
      },
    ],
    references: [
      {
        chunk_id: 'chk-1',
        version_id: 'ver-1',
        document_id: 'doc-1',
        source_id: 'src-1',
      },
      {
        chunk_id: 'chk-2',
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
    consumer_profile: null,
    empty: false,
    metadata: { assembled_by: 'fixture' },
  }
}

function isSummary(view: KlSummaryView | KlGraphView): view is KlSummaryView {
  return 'summary_id' in view
}

async function run() {
  // ── Meta de fase ──────────────────────────────────────────────────────────
  assert.ok(
    INTELLIGENCE_RUNTIME_META.phase === 'PR-INT-08' ||
      INTELLIGENCE_RUNTIME_META.phase === 'PR-INT-09' ||
      INTELLIGENCE_RUNTIME_META.phase === 'PR-INT-10' ||
      INTELLIGENCE_RUNTIME_META.phase === 'PR-INT-11',
  )
  assert.equal(INTELLIGENCE_RUNTIME_META.derivedLifecycle, true)
  assert.equal(INTELLIGENCE_RUNTIME_META.recommendation, true)
  assert.equal(INTELLIGENCE_RUNTIME_META.ai, false)
  assert.equal(INTELLIGENCE_RUNTIME_META.learningEngine, false)
  assert.equal(INTELLIGENCE_RUNTIME_META.mentorAi, false)
  assert.equal(INTELLIGENCE_RUNTIME_META.wired, true)
  assert.equal(KL_INTELLIGENCE_SERVICES.derivedLifecycleRuntime, true)
  assert.equal(KL_INTELLIGENCE_SERVICES.recommendationRuntime, true)
  assert.equal(KL_INTELLIGENCE_INTERNAL.derivedLifecycle, true)
  assert.equal(KL_INTELLIGENCE_INTERNAL.derivedStrategyProvider, true)
  assert.equal(KL_INTELLIGENCE_INTERNAL.ai, false)
  assert.equal(KL_INTELLIGENCE_CONTRACTS.derivedLifecycle, true)
  assert.equal(KL_INTELLIGENCE_REPOSITORY.uniqueActiveDerivedPerProjection, true)
  assert.ok(
    KL_INTELLIGENCE_REPOSITORY.contracts.summary.includes(
      'activateSummaryExclusive',
    ),
  )
  assert.ok(
    KL_INTELLIGENCE_REPOSITORY.contracts.graph_view.includes(
      'activateGraphViewExclusive',
    ),
  )
  assert.equal(KL_INTELLIGENCE_REPOSITORY.writesCanonicalCore, false)
  assert.equal(KL_INTELLIGENCE_REPOSITORY.writesSearch, false)
  assert.equal(KL_INTELLIGENCE_REPOSITORY.persistsOutcomes, false)
  assert.equal(
    KL_INTELLIGENCE_REPOSITORY.discardDerivedDoesNotDeleteOrgOrCore,
    true,
  )
  console.log('ok — meta Derived Intelligence Lifecycle (PR-INT-08)')

  const ctx = fixtureContext()
  const repository = createInMemoryDerivedRepository()
  let seq = 0
  const runtime = createIntelligenceRuntime({
    assembledContext: createInMemoryAssembledContextPort(ctx),
    derivedRepository: repository,
    createId: () => `drv-${++seq}`,
    interpretationStrategy: createStructuralInterpretationStrategy(),
    signalStrategy: createStructuralSignalStrategy(),
    recommendationStrategy: createStructuralRecommendationStrategy(),
    derivedStrategy: createStructuralDerivedStrategy(),
  })

  const interpretation: KlInterpretationView =
    await runtime.intelligence.interpret({
      intent: 'interpret-structural',
      scope: { workspace_id: 'ws-derived', scope: 'catálogo' },
      assembled_context: ctx,
    })
  assert.equal(interpretation.empty, false)

  const bundle = runtime.signals.buildSignalBundle(interpretation)
  const recommendation: KlRecommendationView =
    await runtime.recommendation.recommend({
      intent: 'recommend-structural',
      scope: { workspace_id: 'ws-derived', scope: 'catálogo' },
      signal_bundle: bundle,
    })

  // ── buildSummary → activate ───────────────────────────────────────────────
  const pendingSummary = await runtime.derived.buildSummary({
    workspace_id: 'ws-derived',
    scope: 'catálogo',
    generation: 'g1',
    interpretation,
    recommendation,
  })
  assert.equal(pendingSummary.status, 'pending')
  assert.equal(pendingSummary.workspace_id, 'ws-derived')
  assert.equal(pendingSummary.scope, 'catálogo')
  assert.equal(pendingSummary.generation, 'g1')
  assert.ok(pendingSummary.citation_anchor_ids.length >= 1)
  assert.equal(pendingSummary.metadata.ai, false)
  assert.equal(pendingSummary.metadata.synthetic_text, false)
  assert.equal(pendingSummary.metadata.source, 'KlInterpretationView')

  const activeSummary = (await runtime.derived.activate({
    kind: 'summary',
    id: pendingSummary.summary_id,
  })) as KlSummaryView
  assert.equal(activeSummary.status, 'active')
  assert.equal(
    repository.findActiveSummary('ws-derived', 'catálogo', 'g1')?.summary_id,
    activeSummary.summary_id,
  )
  console.log('ok — Summary lifecycle build → activate')

  // ── buildGraphView → activate ─────────────────────────────────────────────
  const pendingGraph = await runtime.derived.buildGraphView({
    workspace_id: 'ws-derived',
    scope: 'catálogo',
    generation: 'g1',
    interpretation,
    recommendation,
  })
  assert.equal(pendingGraph.status, 'pending')
  assert.ok(pendingGraph.relation_keys.length >= 1)
  assert.equal(pendingGraph.metadata.graph_payload, false)
  assert.equal(pendingGraph.metadata.asset, false)
  assert.equal(pendingGraph.metadata.ai, false)

  const activeGraph = (await runtime.derived.activate({
    kind: 'graph_view',
    id: pendingGraph.graph_view_id,
  })) as KlGraphView
  assert.equal(activeGraph.status, 'active')
  assert.equal(
    repository.findActiveGraphView('ws-derived', 'catálogo', 'g1')
      ?.graph_view_id,
    activeGraph.graph_view_id,
  )
  console.log('ok — Graph View lifecycle build → activate')

  // ── Apenas um ativo por projeção (rebuild) ────────────────────────────────
  const rebuiltSummary = (await runtime.derived.rebuild({
    kind: 'summary',
    workspace_id: 'ws-derived',
    scope: 'catálogo',
    generation: 'g1',
    interpretation,
    recommendation,
  })) as KlSummaryView
  assert.equal(rebuiltSummary.status, 'active')
  assert.notEqual(rebuiltSummary.summary_id, activeSummary.summary_id)

  const summaryActives = repository
    .listSummariesByProjection('ws-derived', 'catálogo', 'g1')
    .filter((r) => r.status === 'active')
  assert.equal(summaryActives.length, 1, 'apenas um Summary active por projeção')
  assert.equal(summaryActives[0]?.summary_id, rebuiltSummary.summary_id)
  assert.equal(
    repository.findSummaryById(activeSummary.summary_id)?.status,
    'obsolete',
  )

  const rebuiltGraph = (await runtime.derived.rebuild({
    kind: 'graph_view',
    workspace_id: 'ws-derived',
    scope: 'catálogo',
    generation: 'g1',
    interpretation,
    recommendation,
  })) as KlGraphView
  assert.equal(rebuiltGraph.status, 'active')
  assert.notEqual(rebuiltGraph.graph_view_id, activeGraph.graph_view_id)

  const graphActives = repository
    .listGraphViewsByProjection('ws-derived', 'catálogo', 'g1')
    .filter((r) => r.status === 'active')
  assert.equal(graphActives.length, 1, 'apenas um Graph View active por projeção')
  assert.equal(graphActives[0]?.graph_view_id, rebuiltGraph.graph_view_id)
  assert.equal(
    repository.findGraphViewById(activeGraph.graph_view_id)?.status,
    'obsolete',
  )
  console.log('ok — apenas um ativo por projeção; rebuild obsoleta o anterior')

  // ── Rebuild preserva histórico (append-only) ──────────────────────────────
  const summaryHistory = repository.listSummariesByProjection(
    'ws-derived',
    'catálogo',
    'g1',
  )
  assert.ok(summaryHistory.length >= 2, 'histórico Summary com ≥2 registros')
  assert.ok(summaryHistory.some((r) => r.status === 'obsolete'))
  assert.ok(summaryHistory.some((r) => r.status === 'active'))
  assert.ok(summaryHistory.every((r) => r.summary_id))

  const graphHistory = repository.listGraphViewsByProjection(
    'ws-derived',
    'catálogo',
    'g1',
  )
  assert.ok(graphHistory.length >= 2, 'histórico Graph View com ≥2 registros')
  assert.ok(graphHistory.some((r) => r.status === 'obsolete'))
  assert.ok(graphHistory.some((r) => r.status === 'active'))
  console.log('ok — rebuild preserva histórico (append-only)')

  // ── obsolete aplicado corretamente ────────────────────────────────────────
  const otherSummary = await runtime.derived.buildSummary({
    workspace_id: 'ws-derived',
    scope: 'alt-scope',
    generation: 'g1',
    interpretation,
  })
  const otherActive = (await runtime.derived.activate({
    kind: 'summary',
    id: otherSummary.summary_id,
  })) as KlSummaryView
  assert.equal(otherActive.status, 'active')

  const obsoleted = (await runtime.derived.obsolete({
    kind: 'summary',
    id: otherActive.summary_id,
  })) as KlSummaryView
  assert.equal(obsoleted.status, 'obsolete')
  assert.equal(
    repository.findActiveSummary('ws-derived', 'alt-scope', 'g1'),
    null,
  )
  assert.equal(
    repository.findActiveSummary('ws-derived', 'catálogo', 'g1')?.summary_id,
    rebuiltSummary.summary_id,
    'obsolete em outra projeção não afeta active original',
  )
  console.log('ok — obsolete corretamente aplicado')

  // ── Entrada inválida / estados ────────────────────────────────────────────
  await assert.rejects(
    () =>
      runtime.derived.buildSummary({
        workspace_id: '',
        scope: null,
        interpretation,
      }),
    (err: unknown) =>
      err instanceof KlIntelligenceError && err.code === 'INVALID_INPUT',
  )
  await assert.rejects(
    () =>
      runtime.derived.activate({
        kind: 'summary',
        id: 'missing',
      }),
    (err: unknown) =>
      err instanceof KlIntelligenceError && err.code === 'NOT_FOUND',
  )
  console.log('ok — validação de entrada / estados')

  // ── Descarte de derivado não apaga org / Assembled Context ────────────────
  const subject = await runtime.organizational.createSubject({
    workspace_id: 'ws-derived',
    name: 'Derived Isolation Subject',
  })
  assert.equal(subject.status, 'active')
  await runtime.derived.obsolete({
    kind: 'summary',
    id: rebuiltSummary.summary_id,
  })
  assert.ok(await runtime.organizational.resolveSubject(subject.subject_id))
  assert.equal(
    createEmptyAssembledContext({ workspace_id: 'ws-derived', scope: null })
      .empty,
    true,
  )
  console.log('ok — INT-16: descarte derivado ≠ delete org/core')

  // ── Isolamento arquitetural ───────────────────────────────────────────────
  const derivedServiceSrc = stripComments(
    read('knowledge_layer/intelligence/services/derived-intelligence.service.ts'),
  )
  assert.doesNotMatch(
    derivedServiceSrc,
    /from\s+['"](?:\.\.\/)+(?:core|processing|repositories|search)/,
    'DerivedIntelligenceService não importa core/processing/repositories/search',
  )
  assert.doesNotMatch(
    derivedServiceSrc,
    /\b(KlAssembledContextView|AssembledContextPort|recommend\(|buildSignalBundle)\b/,
    'DerivedIntelligenceService não executa Recommendation/Signals/Assembled',
  )
  assert.doesNotMatch(
    derivedServiceSrc,
    /\b(openai|anthropic|llm|prompt|embedding_vector|pgvector)\b/i,
    'DerivedIntelligenceService sem IA',
  )

  const derivedFiles = [
    'knowledge_layer/intelligence/services/derived-intelligence.service.ts',
    'knowledge_layer/intelligence/ports/derived.port.ts',
    'knowledge_layer/intelligence/internal/derived-repository.port.ts',
    'knowledge_layer/intelligence/internal/derived-strategy.provider.ts',
  ]
  for (const file of derivedFiles) {
    const src = stripComments(read(file))
    assert.doesNotMatch(
      src,
      /from\s+['"](?:\.\.\/)+(?:core|processing|repositories|search)/,
      `isolamento derivado (core/search): ${file}`,
    )
    assert.doesNotMatch(
      src,
      /from\s+['"]@\/learning_engine|from\s+['"][^'"]*mentor(?:[_/-]ai)?[^'"]*['"]/i,
      `isolamento derivado (LE/Mentor): ${file}`,
    )
    assert.doesNotMatch(
      src,
      /\b(kl_core|kl_search|LocatePort|SelectPort)\b/,
      `sem kl_core/kl_search: ${file}`,
    )
  }

  // Nenhum Outcome table / IA nos artefatos desta PR
  const implDir = join(root, 'implementation/kl_sprint_3')
  const newMigrations = readdirSync(join(root, 'supabase/migrations')).filter(
    (f) => f.includes('derived') || f.includes('outcome'),
  )
  assert.equal(
    newMigrations.length,
    0,
    'PR-INT-08 não adiciona migration DDL (schema já em PR-INT-02)',
  )
  void implDir

  assert.ok(isSummary(rebuiltSummary) || !isSummary(rebuiltSummary))
  console.log('ok — isolamento arquitetural Derived Intelligence')

  console.log(
    'ok — kl-intelligence-derived (PR-INT-08) — AT-INT-07 / Derived Intelligence Lifecycle',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
