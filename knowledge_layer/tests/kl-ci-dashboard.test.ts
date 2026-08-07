/**
 * PR-CI-04 — Dashboard Consumer Integration (AT-CI-03).
 *
 * Valida:
 * - Dashboard utiliza exclusivamente Learning Engine;
 * - Learning Engine delega ao DashboardConsumer (Consumer Runtime);
 * - DashboardConsumer utiliza exclusivamente Knowledge Services;
 * - nenhum import para Search / Intelligence / Foundation runtimes;
 * - DashboardConsumer funcional;
 * - Coach + Review + Practice + Mentor wired;
 * - dependency direction preservada;
 * - DashboardConsumerView contém apenas DTOs públicos.
 *
 * Executar: npm run test:kl-ci-dashboard
 * Suite completa: npm run test:kl
 */
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

import {
  CONSUMER_INTEGRATION_RUNTIME,
  CONSUMER_INTEGRATION_RUNTIME_META,
  createConsumerIntegrationRuntime,
} from '../../consumer_integration'
import {
  createLearningEngine,
  LE_FACTORIES,
} from '../../learning_engine'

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

const FORBIDDEN_DASHBOARD_IMPORT =
  /from\s+['"]@\/(?:consumer_integration|knowledge_layer)(?:\/[^'"]*)?['"]|from\s+['"](?:\.\.\/)+(?:consumer_integration|knowledge_layer)(?:\/[^'"]*)?['"]/

const FORBIDDEN_CI_INTERNAL =
  /from\s+['"]@\/knowledge_layer\/(?:search|intelligence|core|processing|repositories|internal)(?:\/[^'"]*)?['"]|from\s+['"](?:\.\.\/)+knowledge_layer\/(?:search|intelligence|core|processing|repositories|internal)(?:\/[^'"]*)?['"]/

const FORBIDDEN_LE_KS =
  /from\s+['"]@\/knowledge_layer(?:\/[^'"]*)?['"]|from\s+['"](?:\.\.\/)+knowledge_layer(?:\/[^'"]*)?['"]/

const NEED = {
  intent: 'at-ci-03-dashboard',
  scope: { workspace_id: 'ws-ci-03', user_id: null, scope: null },
}

async function run() {
  // ── Metadata PR-CI-04 ─────────────────────────────────────────────────────
  assert.equal(
    CONSUMER_INTEGRATION_RUNTIME_META.status,
    'consumer-integration-complete',
  )
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.phase, 'PR-CI-11')
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.dashboard, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.wired, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.consumersWired.dashboard, true)
  assert.equal(
    CONSUMER_INTEGRATION_RUNTIME_META.consumersWired.studySession,
    true,
  )
  assert.equal(
    CONSUMER_INTEGRATION_RUNTIME_META.consumersWired.guidedStudy,
    true,
  )
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.consumersWired.coach, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.consumersWired.review, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.consumersWired.practice, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.consumersWired.mentor, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.learningEngine, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.knowledgeServices, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME.pr, 'PR-CI-11')
  assert.equal(LE_FACTORIES.dashboard, true)
  assert.equal(LE_FACTORIES.studySession, true)
  assert.equal(LE_FACTORIES.coach, true)
  assert.equal(LE_FACTORIES.review, true)
  assert.equal(LE_FACTORIES.practice, true)
  assert.equal(LE_FACTORIES.knowledgeServices, false)
  console.log('ok — metadata consumer-integration-complete; Dashboard preservado')

  // ── Dashboard UI → Learning Engine only ───────────────────────────────────
  for (const file of listTsFiles('modules/dashboard')) {
    const src = read(file)
    assert.doesNotMatch(
      src,
      FORBIDDEN_DASHBOARD_IMPORT,
      `Dashboard ↛ CI/KS direto: ${file}`,
    )
    assert.doesNotMatch(
      src,
      /from\s+['"]@\/knowledge_layer\/(?:search|intelligence)/,
      `Dashboard ↛ Search/Intelligence: ${file}`,
    )
  }
  const dashHook = stripComments(read('modules/dashboard/hooks/use-dashboard.ts'))
  assert.match(dashHook, /from\s+['"]@\/learning_engine['"]/)
  console.log('ok — Dashboard utiliza exclusivamente Learning Engine')

  // ── LE orquestra DashboardConsumer (sem KS direto) ────────────────────────
  const leFactory = stripComments(
    read('learning_engine/factories/create-learning-engine.ts'),
  )
  assert.match(leFactory, /fulfillDashboard/)
  assert.match(leFactory, /consumerRuntime\.dashboard\.fulfill/)
  assert.doesNotMatch(leFactory, FORBIDDEN_LE_KS)
  assert.doesNotMatch(
    leFactory,
    /\b(recommend|interpret|search|assembleContext|createKnowledgeServices)\s*\(/,
  )

  const runtime = createLearningEngine()
  assert.equal(typeof runtime.fulfillDashboard, 'function')

  const view = await runtime.fulfillDashboard(NEED)
  assert.equal(view.metadata.wired, true)
  assert.equal(view.metadata.learning_engine, true)
  assert.equal(view.metadata.knowledge_services, true)
  assert.equal(view.metadata.consumer, 'dashboard')
  assert.ok(Array.isArray(view.recommendations))
  assert.ok(Array.isArray(view.priorities))
  assert.ok(Array.isArray(view.pending_reviews))
  assert.equal(typeof view.mission.empty, 'boolean')
  assert.equal(typeof view.progress.empty, 'boolean')
  assert.equal(typeof view.indicators.empty, 'boolean')
  assert.equal(typeof view.summary.empty, 'boolean')
  assert.equal(view.runtime_status.knowledge_services, true)
  assert.equal(view.runtime_status.recommendation_runtime, true)
  assert.equal(view.runtime_status.derived_runtime, true)
  console.log('ok — Learning Engine → DashboardConsumer → DashboardConsumerView')

  // ── DashboardConsumerView: apenas DTOs públicos ───────────────────────────
  const viewKeys = Object.keys(view).sort()
  assert.deepEqual(viewKeys, [
    'indicators',
    'metadata',
    'mission',
    'pending_reviews',
    'priorities',
    'progress',
    'recommendations',
    'runtime_status',
    'summary',
  ])
  const viewSrc = JSON.stringify(view)
  assert.doesNotMatch(viewSrc, /InterpretationView|SignalBundle|SearchResult/)
  assert.doesNotMatch(
    viewSrc,
    /KlVersionSnapshot|KlDocumentSnapshot|Repository|Aggregate/,
  )

  const publicTypes = stripComments(
    read('consumer_integration/ports/public-types.ts'),
  )
  assert.match(publicTypes, /DashboardConsumerView/)
  assert.match(publicTypes, /DashboardRecommendationDto/)
  assert.match(publicTypes, /DashboardPriorityDto/)
  assert.match(publicTypes, /DashboardRuntimeStatusDto/)
  assert.doesNotMatch(publicTypes, /KlInterpretationView|KlSignalBundleView/)
  assert.doesNotMatch(publicTypes, /KlSearchResultView|KlRecommendationItem/)
  console.log('ok — DashboardConsumerView contém apenas DTOs públicos')

  // ── DashboardConsumer → KS only (barrel); sem runtimes internos ───────────
  const dashConsumer = stripComments(
    read('consumer_integration/services/dashboard.consumer.ts'),
  )
  assert.match(dashConsumer, /deps\.knowledgeServices|knowledgeServices/)
  assert.match(dashConsumer, /\.recommendation\.recommend/)
  assert.match(dashConsumer, /\.derived\.summary/)
  assert.match(dashConsumer, /getRuntimeStatus/)
  assert.doesNotMatch(dashConsumer, /notWired/)
  assert.doesNotMatch(dashConsumer, FORBIDDEN_CI_INTERNAL)
  assert.doesNotMatch(
    dashConsumer,
    /createSearchRuntime|createIntelligenceRuntime/,
  )
  assert.doesNotMatch(
    dashConsumer,
    /from\s+['"]@\/learning_engine/,
  )

  for (const file of listTsFiles('consumer_integration')) {
    assert.doesNotMatch(
      read(file),
      FORBIDDEN_CI_INTERNAL,
      `CI ↛ Search/Intelligence/Foundation internals: ${file}`,
    )
  }
  console.log(
    'ok — DashboardConsumer utiliza exclusivamente Knowledge Services (barrel)',
  )

  // ── Coach + Review + Practice + Mentor wired ────────────────────────────────
  const coachView = await runtime.fulfillCoach(NEED)
  assert.equal(coachView.metadata.wired, true)
  assert.equal(coachView.metadata.consumer, 'coach')

  const reviewView = await runtime.fulfillReview(NEED)
  assert.equal(reviewView.metadata.wired, true)
  assert.equal(reviewView.metadata.consumer, 'review')

  const practiceView = await runtime.fulfillPractice(NEED)
  assert.equal(practiceView.metadata.wired, true)
  assert.equal(practiceView.metadata.consumer, 'practice')

  const mentorView = await runtime.fulfillMentor(NEED)
  assert.equal(mentorView.metadata.wired, true)
  assert.equal(mentorView.metadata.consumer, 'mentor')

  const ciRuntime = createConsumerIntegrationRuntime()
  const viaCi = await ciRuntime.dashboard.fulfill(NEED)
  assert.equal(viaCi.metadata.wired, true)
  assert.equal(viaCi.metadata.consumer, 'dashboard')
  console.log(
    'ok — DashboardConsumer funcional; Coach+Review+Practice+Mentor wired',
  )

  // ── Dependency direction ──────────────────────────────────────────────────
  assert.match(leFactory, /from\s+['"]@\/consumer_integration['"]/)
  assert.doesNotMatch(leFactory, /createKnowledgeServices\b/)
  assert.doesNotMatch(leFactory, /createSearchRuntime/)
  assert.doesNotMatch(leFactory, /createIntelligenceRuntime/)

  const adapterSrc = stripComments(
    read('consumer_integration/internal/knowledge-services.adapter.ts'),
  )
  assert.match(adapterSrc, /from\s+['"]@\/knowledge_layer['"]/)

  for (const file of listTsFiles('consumer_integration')) {
    assert.doesNotMatch(
      read(file),
      /from\s+['"]@\/learning_engine/,
      `CI ↛ LE (sem ciclo): ${file}`,
    )
  }

  const publicBarrel = stripComments(read('knowledge_layer/index.ts'))
  assert.doesNotMatch(
    publicBarrel,
    /createConsumerIntegrationRuntime|createLearningEngine/,
  )
  console.log(
    'ok — direção Dashboard → LE → DashboardConsumer → KS → Intelligence → Search → Foundation',
  )

  console.log(
    'ok — kl-ci-dashboard (AT-CI-03) — PR-CI-04 Dashboard Consumer Integration',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
