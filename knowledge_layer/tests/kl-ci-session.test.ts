/**
 * PR-CI-05 — Study Session & Guided Study Integration (AT-CI-04).
 *
 * Valida:
 * - Study Session utiliza exclusivamente Learning Engine;
 * - Guided Study permanece interno à Session (capability / mode);
 * - StudySessionConsumer utiliza exclusivamente Knowledge Services;
 * - ausência de imports para runtimes internos (Search / Intelligence / Foundation);
 * - Dashboard continua funcionando;
 * - Coach + Review + Practice + Mentor wired;
 * - StudySessionView contém apenas DTOs públicos.
 *
 * Executar: npm run test:kl-ci-session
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
  intent: 'at-ci-04-session',
  scope: { workspace_id: 'ws-ci-04', user_id: null, scope: null },
  session_id: null as string | null,
}

async function run() {
  // ── Metadata PR-CI-05 ─────────────────────────────────────────────────────
  assert.equal(
    CONSUMER_INTEGRATION_RUNTIME_META.status,
    'consumer-integration-complete',
  )
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.phase, 'PR-CI-11')
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.studySession, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.guidedStudy, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.dashboard, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.coach, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.review, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.practice, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.wired, true)
  assert.equal(
    CONSUMER_INTEGRATION_RUNTIME_META.consumersWired.studySession,
    true,
  )
  assert.equal(
    CONSUMER_INTEGRATION_RUNTIME_META.consumersWired.guidedStudy,
    true,
  )
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.consumersWired.dashboard, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.consumersWired.coach, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.consumersWired.review, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.consumersWired.practice, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.consumersWired.mentor, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME.pr, 'PR-CI-11')
  assert.equal(LE_FACTORIES.studySession, true)
  assert.equal(LE_FACTORIES.guidedStudy, true)
  assert.equal(LE_FACTORIES.dashboard, true)
  assert.equal(LE_FACTORIES.coach, true)
  assert.equal(LE_FACTORIES.review, true)
  assert.equal(LE_FACTORIES.practice, true)
  assert.equal(LE_FACTORIES.knowledgeServices, false)
  console.log('ok — metadata consumer-integration-complete; Session preservada (PR-CI-11)')

  // ── Study Session UI → Learning Engine only ───────────────────────────────
  for (const file of listTsFiles('modules/study')) {
    const src = read(file)
    assert.doesNotMatch(
      src,
      FORBIDDEN_PRODUCT_IMPORT,
      `Study Session ↛ CI/KS direto: ${file}`,
    )
    assert.doesNotMatch(
      src,
      /from\s+['"]@\/knowledge_layer\/(?:search|intelligence)/,
      `Study Session ↛ Search/Intelligence: ${file}`,
    )
  }
  const sessionScreen = stripComments(
    read('modules/study/screens/study-session-screen.tsx'),
  )
  assert.match(sessionScreen, /from\s+['"]@\/learning_engine['"]/)
  console.log('ok — Study Session utiliza exclusivamente Learning Engine')

  // ── LE orquestra StudySessionConsumer (sem KS direto) ─────────────────────
  const leFactory = stripComments(
    read('learning_engine/factories/create-learning-engine.ts'),
  )
  assert.match(leFactory, /fulfillStudySession/)
  assert.match(leFactory, /consumerRuntime\.studySession\.fulfill/)
  assert.doesNotMatch(leFactory, /fulfillGuidedStudy/)
  assert.doesNotMatch(leFactory, FORBIDDEN_LE_KS)
  assert.doesNotMatch(
    leFactory,
    /\b(recommend|interpret|search|assembleContext|createKnowledgeServices)\s*\(/,
  )

  const runtime = createLearningEngine()
  assert.equal(typeof runtime.fulfillStudySession, 'function')
  assert.equal(typeof runtime.fulfillDashboard, 'function')

  const view = await runtime.fulfillStudySession(NEED)
  assert.equal(view.metadata.wired, true)
  assert.equal(view.metadata.learning_engine, true)
  assert.equal(view.metadata.knowledge_services, true)
  assert.equal(view.metadata.consumer, 'study_session')
  assert.equal(view.metadata.mode, 'standard')
  assert.ok(Array.isArray(view.recommendations))
  assert.ok(Array.isArray(view.review))
  assert.ok(Array.isArray(view.evidence))
  assert.equal(typeof view.mission.empty, 'boolean')
  assert.equal(typeof view.assembled_context.empty, 'boolean')
  assert.equal(typeof view.summary.empty, 'boolean')
  assert.equal(typeof view.graph.empty, 'boolean')
  assert.equal(view.runtime_status.knowledge_services, true)
  assert.equal(view.runtime_status.recommendation_runtime, true)
  assert.equal(view.runtime_status.retrieval_runtime, true)
  assert.equal(view.runtime_status.context_runtime, true)
  console.log('ok — Learning Engine → StudySessionConsumer → StudySessionView')

  // ── Guided Study interno à Session ────────────────────────────────────────
  const guidedViaLe = await runtime.fulfillStudySession({
    ...NEED,
    mode: 'guided',
  })
  assert.equal(guidedViaLe.metadata.mode, 'guided')
  assert.equal(guidedViaLe.metadata.guided_study, true)
  assert.equal(guidedViaLe.metadata.consumer, 'study_session')
  assert.ok(guidedViaLe.metadata.capabilities.includes('guided_study'))

  const guidedPort = await runtime.consumerRuntime.guidedStudy.fulfill(NEED)
  assert.equal(guidedPort.metadata.via_study_session, true)
  assert.equal(guidedPort.metadata.mode, 'guided')
  assert.equal(guidedPort.metadata.consumer, 'guided_study')

  const guidedConsumerSrc = stripComments(
    read('consumer_integration/services/guided-study.consumer.ts'),
  )
  assert.match(guidedConsumerSrc, /fulfillStudySessionNeed/)
  assert.match(guidedConsumerSrc, /mode:\s*['"]guided['"]/)
  assert.match(guidedConsumerSrc, /via_study_session:\s*true/)
  assert.doesNotMatch(guidedConsumerSrc, /notWired/)
  assert.doesNotMatch(
    guidedConsumerSrc,
    /\.(search|retrieve|assembleContext|interpret|recommend)\s*\(/,
    'Guided Study sem KS próprio (delega à Session)',
  )
  console.log('ok — Guided Study permanece interno à Study Session')

  // ── StudySessionView: apenas DTOs públicos ────────────────────────────────
  const viewKeys = Object.keys(view).sort()
  assert.deepEqual(viewKeys, [
    'assembled_context',
    'evidence',
    'graph',
    'metadata',
    'mission',
    'recommendations',
    'review',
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
  assert.match(publicTypes, /StudySessionConsumerView|StudySessionView/)
  assert.match(publicTypes, /StudySessionAssembledContextDto/)
  assert.match(publicTypes, /StudySessionRecommendationDto/)
  assert.match(publicTypes, /StudySessionRuntimeStatusDto/)
  assert.doesNotMatch(publicTypes, /KlInterpretationView|KlSignalBundleView/)
  assert.doesNotMatch(publicTypes, /KlSearchResultView|KlRecommendationItem/)
  console.log('ok — StudySessionView contém apenas DTOs públicos')

  // ── StudySessionConsumer → KS only (barrel); sem runtimes internos ────────
  const sessionFulfill = stripComments(
    read('consumer_integration/services/study-session.fulfill.ts'),
  )
  assert.match(sessionFulfill, /retrieval\.retrieve/)
  assert.match(sessionFulfill, /context\.assembleContext/)
  assert.match(sessionFulfill, /recommendation\.recommend/)
  assert.match(sessionFulfill, /derived\.summary/)
  assert.match(sessionFulfill, /getRuntimeStatus/)
  assert.doesNotMatch(sessionFulfill, /notWired/)
  assert.doesNotMatch(sessionFulfill, FORBIDDEN_CI_INTERNAL)
  assert.doesNotMatch(
    sessionFulfill,
    /\.search\.(search|locate)\s*\(|ks\.search\b/,
    'StudySession sem Search direto',
  )
  assert.doesNotMatch(
    sessionFulfill,
    /createSearchRuntime|createIntelligenceRuntime/,
  )

  const sessionConsumer = stripComments(
    read('consumer_integration/services/study-session.consumer.ts'),
  )
  assert.match(sessionConsumer, /fulfillStudySessionNeed/)
  assert.doesNotMatch(sessionConsumer, /notWired/)
  assert.doesNotMatch(sessionConsumer, /from\s+['"]@\/learning_engine/)

  for (const file of listTsFiles('consumer_integration')) {
    assert.doesNotMatch(
      read(file),
      FORBIDDEN_CI_INTERNAL,
      `CI ↛ Search/Intelligence/Foundation internals: ${file}`,
    )
  }
  console.log(
    'ok — StudySessionConsumer utiliza exclusivamente Knowledge Services (barrel)',
  )

  // ── Dashboard continua funcionando ────────────────────────────────────────
  const dashView = await runtime.fulfillDashboard({
    intent: NEED.intent,
    scope: NEED.scope,
  })
  assert.equal(dashView.metadata.wired, true)
  assert.equal(dashView.metadata.consumer, 'dashboard')
  assert.equal(dashView.runtime_status.knowledge_services, true)
  console.log('ok — Dashboard continua funcionando')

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
  const viaCi = await ciRuntime.studySession.fulfill(NEED)
  assert.equal(viaCi.metadata.wired, true)
  assert.equal(viaCi.metadata.consumer, 'study_session')
  console.log(
    'ok — StudySessionConsumer funcional; Coach+Review+Practice+Mentor wired',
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
    'ok — direção Study Session → LE → StudySessionConsumer → KS → Intelligence → Search → Foundation',
  )

  console.log(
    'ok — kl-ci-session (AT-CI-04) — PR-CI-05 Study Session & Guided Study Integration',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
