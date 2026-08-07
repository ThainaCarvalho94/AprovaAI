/**
 * PR-CI-08 — Practice Integration (AT-CI-07).
 * Metadata alinhada a PR-CI-11 (`consumer-integration-complete`).
 *
 * Valida:
 * - Practice utiliza exclusivamente Learning Engine;
 * - PracticeConsumer utiliza exclusivamente Knowledge Services;
 * - ausência de imports para Search / Foundation / Intelligence internos;
 * - Dashboard, Session, Coach e Review continuam funcionando;
 * - Mentor permanece wired (PR-CI-09);
 * - PracticeView contém apenas DTOs públicos.
 *
 * Executar: npm run test:kl-ci-practice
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

const FORBIDDEN_PRODUCT_IMPORT =
  /from\s+['"]@\/(?:consumer_integration|knowledge_layer)(?:\/[^'"]*)?['"]|from\s+['"](?:\.\.\/)+(?:consumer_integration|knowledge_layer)(?:\/[^'"]*)?['"]/

const FORBIDDEN_CI_INTERNAL =
  /from\s+['"]@\/knowledge_layer\/(?:search|intelligence|core|processing|repositories|internal)(?:\/[^'"]*)?['"]|from\s+['"](?:\.\.\/)+knowledge_layer\/(?:search|intelligence|core|processing|repositories|internal)(?:\/[^'"]*)?['"]/

const FORBIDDEN_LE_KS =
  /from\s+['"]@\/knowledge_layer(?:\/[^'"]*)?['"]|from\s+['"](?:\.\.\/)+knowledge_layer(?:\/[^'"]*)?['"]/

const NEED = {
  intent: 'at-ci-07-practice',
  scope: { workspace_id: 'ws-ci-07', user_id: null, scope: null },
}

async function run() {
  // ── Metadata PR-CI-11 ─────────────────────────────────────────────────────
  assert.equal(
    CONSUMER_INTEGRATION_RUNTIME_META.status,
    'consumer-integration-complete',
  )
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.phase, 'PR-CI-11')
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.practice, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.review, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.coach, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.dashboard, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.studySession, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.guidedStudy, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.wired, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.consumersWired.practice, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.consumersWired.review, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.consumersWired.coach, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.consumersWired.dashboard, true)
  assert.equal(
    CONSUMER_INTEGRATION_RUNTIME_META.consumersWired.studySession,
    true,
  )
  assert.equal(
    CONSUMER_INTEGRATION_RUNTIME_META.consumersWired.guidedStudy,
    true,
  )
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.consumersWired.mentor, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME.pr, 'PR-CI-11')
  assert.equal(LE_FACTORIES.practice, true)
  assert.equal(LE_FACTORIES.mentor, true)
  assert.equal(LE_FACTORIES.review, true)
  assert.equal(LE_FACTORIES.coach, true)
  assert.equal(LE_FACTORIES.dashboard, true)
  assert.equal(LE_FACTORIES.studySession, true)
  assert.equal(LE_FACTORIES.knowledgeServices, false)
  console.log('ok — metadata consumer-integration-complete (PR-CI-11)')

  // ── Practice UI → Learning Engine only ────────────────────────────────────
  const practiceUiCandidates = [
    'modules/questions/components',
    'app/(app)/practice',
    'app/(app)/questoes',
  ]
  for (const practiceUi of practiceUiCandidates) {
    const abs = join(root, practiceUi)
    if (!existsSync(abs)) continue
    const files = listTsFiles(practiceUi)
    for (const file of files) {
      const src = read(file)
      assert.doesNotMatch(
        src,
        FORBIDDEN_PRODUCT_IMPORT,
        `Practice UI ↛ CI/KS direto: ${file}`,
      )
      assert.doesNotMatch(
        src,
        /from\s+['"]@\/knowledge_layer\/(?:search|intelligence)/,
        `Practice UI ↛ Search/Intelligence: ${file}`,
      )
    }
  }
  console.log('ok — Practice utiliza exclusivamente Learning Engine')

  // ── LE orquestra PracticeConsumer (sem KS direto) ─────────────────────────
  const leFactory = stripComments(
    read('learning_engine/factories/create-learning-engine.ts'),
  )
  assert.match(leFactory, /fulfillPractice/)
  assert.match(leFactory, /consumerRuntime\.practice\.fulfill/)
  assert.doesNotMatch(leFactory, FORBIDDEN_LE_KS)
  assert.doesNotMatch(
    leFactory,
    /\b(recommend|interpret|search|assembleContext|createKnowledgeServices)\s*\(/,
  )

  const runtime = createLearningEngine()
  assert.equal(typeof runtime.fulfillPractice, 'function')
  assert.equal(typeof runtime.fulfillReview, 'function')
  assert.equal(typeof runtime.fulfillCoach, 'function')
  assert.equal(typeof runtime.fulfillDashboard, 'function')
  assert.equal(typeof runtime.fulfillStudySession, 'function')

  const view = await runtime.fulfillPractice(NEED)
  assert.equal(view.metadata.wired, true)
  assert.equal(view.metadata.learning_engine, true)
  assert.equal(view.metadata.knowledge_services, true)
  assert.equal(view.metadata.consumer, 'practice')
  assert.ok(Array.isArray(view.recommendations))
  assert.ok(Array.isArray(view.weakness))
  assert.ok(Array.isArray(view.priority))
  assert.ok(Array.isArray(view.evidence))
  assert.equal(typeof view.summary.empty, 'boolean')
  assert.equal(view.runtime_status.knowledge_services, true)
  assert.equal(view.runtime_status.recommendation_runtime, true)
  assert.equal(view.runtime_status.derived_runtime, true)
  console.log('ok — Learning Engine → PracticeConsumer → PracticeView')

  // ── PracticeView: apenas DTOs públicos ────────────────────────────────────
  const viewKeys = Object.keys(view).sort()
  assert.deepEqual(viewKeys, [
    'evidence',
    'metadata',
    'priority',
    'recommendations',
    'runtime_status',
    'summary',
    'weakness',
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
  assert.match(publicTypes, /PracticeConsumerView|PracticeView/)
  assert.match(publicTypes, /PracticeRecommendationDto/)
  assert.match(publicTypes, /PracticeWeaknessDto/)
  assert.match(publicTypes, /PracticePriorityDto/)
  assert.match(publicTypes, /PracticeEvidenceDto/)
  assert.match(publicTypes, /PracticeSummaryDto/)
  assert.match(publicTypes, /PracticeRuntimeStatusDto/)
  assert.doesNotMatch(publicTypes, /KlInterpretationView|KlSignalBundleView/)
  assert.doesNotMatch(publicTypes, /KlSearchResultView|KlRecommendationItem/)
  console.log('ok — PracticeView contém apenas DTOs públicos')

  // ── PracticeConsumer → KS only (barrel); sem runtimes internos ────────────
  const practiceConsumer = stripComments(
    read('consumer_integration/services/practice.consumer.ts'),
  )
  assert.match(practiceConsumer, /recommendation\.recommend/)
  assert.match(practiceConsumer, /derived\.summary/)
  assert.match(practiceConsumer, /getRuntimeStatus/)
  assert.doesNotMatch(practiceConsumer, /notWired/)
  assert.doesNotMatch(practiceConsumer, FORBIDDEN_CI_INTERNAL)
  assert.doesNotMatch(
    practiceConsumer,
    /\.search\.(search|locate)\s*\(|ks\.search\b/,
    'Practice sem Search direto',
  )
  assert.doesNotMatch(
    practiceConsumer,
    /\.interpret\s*\(|intelligence\.interpret/,
    'Practice sem Interpretation direto',
  )
  assert.doesNotMatch(
    practiceConsumer,
    /createSearchRuntime|createIntelligenceRuntime/,
  )
  assert.doesNotMatch(practiceConsumer, /from\s+['"]@\/learning_engine/)

  for (const file of listTsFiles('consumer_integration')) {
    assert.doesNotMatch(
      read(file),
      FORBIDDEN_CI_INTERNAL,
      `CI ↛ Search/Intelligence/Foundation internals: ${file}`,
    )
  }
  console.log(
    'ok — PracticeConsumer utiliza exclusivamente Knowledge Services (barrel)',
  )

  // ── Dashboard + Session + Coach + Review continuam funcionando ────────────
  const dashView = await runtime.fulfillDashboard(NEED)
  assert.equal(dashView.metadata.wired, true)
  assert.equal(dashView.metadata.consumer, 'dashboard')
  assert.equal(dashView.runtime_status.knowledge_services, true)

  const sessionView = await runtime.fulfillStudySession({
    ...NEED,
    session_id: null,
  })
  assert.equal(sessionView.metadata.wired, true)
  assert.equal(sessionView.metadata.consumer, 'study_session')
  assert.equal(sessionView.runtime_status.knowledge_services, true)

  const coachView = await runtime.fulfillCoach(NEED)
  assert.equal(coachView.metadata.wired, true)
  assert.equal(coachView.metadata.consumer, 'coach')
  assert.equal(coachView.runtime_status.knowledge_services, true)

  const reviewView = await runtime.fulfillReview(NEED)
  assert.equal(reviewView.metadata.wired, true)
  assert.equal(reviewView.metadata.consumer, 'review')
  assert.equal(reviewView.runtime_status.knowledge_services, true)
  console.log(
    'ok — Dashboard, Study Session, Coach e Review continuam funcionando',
  )

  // ── Mentor wired (PR-CI-09) ───────────────────────────────────────────────
  const mentorView = await runtime.fulfillMentor(NEED)
  assert.equal(mentorView.metadata.wired, true)
  assert.equal(mentorView.metadata.consumer, 'mentor')
  assert.equal(mentorView.runtime_status.knowledge_services, true)

  const ciRuntime = createConsumerIntegrationRuntime()
  const viaCi = await ciRuntime.practice.fulfill(NEED)
  assert.equal(viaCi.metadata.wired, true)
  assert.equal(viaCi.metadata.consumer, 'practice')
  console.log('ok — PracticeConsumer funcional; Mentor wired')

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
    'ok — direção Practice → LE → PracticeConsumer → KS → Intelligence → Search → Foundation',
  )

  console.log(
    'ok — kl-ci-practice (AT-CI-07) — Practice Integration (meta PR-CI-11)',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
