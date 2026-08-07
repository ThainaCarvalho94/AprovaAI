/**
 * PR-CI-03 / PR-CI-04 — Learning Engine Wiring (AT-CI-02).
 *
 * Valida:
 * - Learning Engine depende apenas de Consumer Runtime;
 * - Learning Engine não conhece Knowledge Services diretamente;
 * - Consumer Runtime continua encapsulando o acesso ao Knowledge Layer;
 * - direção de dependência preservada;
 * - Dashboard via fulfillDashboard; Study Session via fulfillStudySession;
 * - Guided Study permanece capability da Session; Coach via fulfillCoach;
 * - Practice via fulfillPractice; Mentor via fulfillMentor.
 *
 * Executar: npm run test:kl-ci-le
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

const FORBIDDEN_LE_KS =
  /from\s+['"]@\/knowledge_layer(?:\/[^'"]*)?['"]|from\s+['"](?:\.\.\/)+knowledge_layer(?:\/[^'"]*)?['"]/

const FORBIDDEN_LE_INTERNAL_RUNTIME =
  /\b(createSearchRuntime|createIntelligenceRuntime|createKnowledgeServices)\b/

const FORBIDDEN_CI_LE =
  /from\s+['"]@\/learning_engine(?:\/[^'"]*)?['"]|from\s+['"](?:\.\.\/)*learning_engine(?:\/[^'"]*)?['"]/

const NEED = {
  intent: 'at-ci-02',
  scope: { workspace_id: 'ws-ci-02', user_id: null, scope: null },
}

async function run() {
  // ── Artefatos estruturais PR-CI-03/04 ─────────────────────────────────────
  for (const rel of [
    'learning_engine/factories/create-learning-engine.ts',
    'learning_engine/factories/index.ts',
    'consumer_integration/ports/consumer-runtime.port.ts',
  ]) {
    assert.equal(existsSync(join(root, rel)), true, `ausente: ${rel}`)
  }
  console.log('ok — artefatos LE factory + ConsumerRuntimePort presentes')

  // ── Metadata: Dashboard + Session + Coach + Review + Practice wired via LE ──
  assert.equal(
    CONSUMER_INTEGRATION_RUNTIME_META.status,
    'consumer-integration-complete',
  )
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.phase, 'PR-CI-11')
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.learningEngine, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.knowledgeServices, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.dashboard, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.studySession, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.guidedStudy, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.coach, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.review, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.practice, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.mentor, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.consumersWired.dashboard, true)
  assert.equal(
    CONSUMER_INTEGRATION_RUNTIME_META.consumersWired.studySession,
    true,
  )
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.consumersWired.coach, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.consumersWired.review, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.consumersWired.practice, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.consumersWired.mentor, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.wired, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME.pr, 'PR-CI-11')
  assert.equal(LE_FACTORIES.consumerIntegration, true)
  assert.equal(LE_FACTORIES.dashboard, true)
  assert.equal(LE_FACTORIES.studySession, true)
  assert.equal(LE_FACTORIES.guidedStudy, true)
  assert.equal(LE_FACTORIES.coach, true)
  assert.equal(LE_FACTORIES.review, true)
  assert.equal(LE_FACTORIES.practice, true)
  assert.equal(LE_FACTORIES.mentor, true)
  assert.equal(LE_FACTORIES.knowledgeServices, false)
  assert.equal(LE_FACTORIES.search, false)
  assert.equal(LE_FACTORIES.intelligence, false)
  assert.equal(LE_FACTORIES.foundation, false)
  assert.equal(LE_FACTORIES.composesOnly, true)
  console.log(
    'ok — metadata consumer-integration-complete (LE=true · KS=true · practice=true)',
  )

  // ── LE factory injeta Consumer Runtime + fulfillDashboard/StudySession ────
  const factorySrc = stripComments(
    read('learning_engine/factories/create-learning-engine.ts'),
  )
  assert.match(factorySrc, /createConsumerIntegrationRuntime/)
  assert.match(factorySrc, /ConsumerRuntimePort/)
  assert.match(factorySrc, /fulfillDashboard/)
  assert.match(factorySrc, /fulfillStudySession/)
  assert.match(factorySrc, /fulfillCoach/)
  assert.match(factorySrc, /fulfillReview/)
  assert.match(factorySrc, /fulfillPractice/)
  assert.match(factorySrc, /fulfillMentor/)
  assert.match(factorySrc, /consumerRuntime\.review\.fulfill/)
  assert.match(factorySrc, /consumerRuntime\.studySession\.fulfill/)
  assert.match(factorySrc, /consumerRuntime\.coach\.fulfill/)
  assert.match(factorySrc, /consumerRuntime\.practice\.fulfill/)
  assert.match(factorySrc, /consumerRuntime\.mentor\.fulfill/)
  assert.match(factorySrc, /from\s+['"]@\/consumer_integration['"]/)
  assert.doesNotMatch(factorySrc, FORBIDDEN_LE_KS)
  assert.doesNotMatch(factorySrc, FORBIDDEN_LE_INTERNAL_RUNTIME)
  assert.doesNotMatch(
    factorySrc,
    /\b(recommend|interpret|search|mastery|createKnowledgeServices)\s*\(/,
  )

  const runtime = createLearningEngine()
  assert.ok(runtime.consumerRuntime, 'LE expõe consumerRuntime')
  assert.equal(typeof runtime.fulfillDashboard, 'function')
  assert.equal(typeof runtime.fulfillStudySession, 'function')
  assert.equal(typeof runtime.fulfillCoach, 'function')
  assert.equal(typeof runtime.fulfillReview, 'function')
  assert.equal(typeof runtime.fulfillPractice, 'function')
  assert.equal(typeof runtime.fulfillMentor, 'function')
  assert.ok(runtime.consumerRuntime.dashboard)
  assert.ok(runtime.consumerRuntime.studySession)
  assert.ok(runtime.consumerRuntime.guidedStudy)
  assert.ok(runtime.consumerRuntime.coach)
  assert.ok(runtime.consumerRuntime.review)
  assert.ok(runtime.consumerRuntime.practice)
  assert.ok(runtime.consumerRuntime.mentor)

  const injected = createConsumerIntegrationRuntime()
  const withDeps = createLearningEngine({ consumerRuntime: injected })
  assert.equal(
    withDeps.consumerRuntime,
    injected,
    'LE preserva Consumer Runtime injetado',
  )
  console.log(
    'ok — createLearningEngine injeta Consumer Runtime + fulfillDashboard/StudySession/Coach',
  )

  // ── LE depende apenas de Consumer Runtime (não KS direto) ─────────────────
  const leFactoryFiles = listTsFiles('learning_engine/factories')
  for (const file of leFactoryFiles) {
    const src = read(file)
    const code = stripComments(src)
    assert.doesNotMatch(
      code,
      FORBIDDEN_LE_KS,
      `LE factories ↛ Knowledge Services: ${file}`,
    )
    assert.doesNotMatch(
      code,
      FORBIDDEN_LE_INTERNAL_RUNTIME,
      `LE factories ↛ Search/Intelligence/KS factory: ${file}`,
    )
  }

  const leBarrel = stripComments(read('learning_engine/index.ts'))
  assert.match(leBarrel, /createLearningEngine/)
  assert.match(leBarrel, /DashboardConsumerView|DashboardConsumerNeed/)
  assert.match(leBarrel, /StudySessionConsumerView|StudySessionNeed|StudySessionView/)
  assert.match(leBarrel, /CoachConsumerView|CoachNeed|CoachView/)
  assert.doesNotMatch(
    leBarrel,
    /export\s+\{[^}]*createConsumerIntegrationRuntime/,
    'LE não reexporta createConsumerIntegrationRuntime',
  )
  assert.doesNotMatch(leBarrel, FORBIDDEN_LE_KS)
  assert.doesNotMatch(
    leBarrel,
    /from\s+['"]@\/consumer_integration/,
    'barrel LE não importa CI diretamente (só factories)',
  )
  console.log('ok — LE depende apenas de Consumer Runtime (sem KS direto)')

  // ── CI encapsula KS; CI ↛ LE (sem ciclo) ──────────────────────────────────
  const ciFiles = listTsFiles('consumer_integration')
  for (const file of ciFiles) {
    assert.doesNotMatch(
      read(file),
      FORBIDDEN_CI_LE,
      `CI ↛ LE (sem ciclo): ${file}`,
    )
  }

  const adapterSrc = stripComments(
    read('consumer_integration/internal/knowledge-services.adapter.ts'),
  )
  assert.match(adapterSrc, /from\s+['"]@\/knowledge_layer['"]/)
  assert.match(adapterSrc, /createKnowledgeServices/)

  const ciFactorySrc = stripComments(
    read(
      'consumer_integration/factories/create-consumer-integration-runtime.ts',
    ),
  )
  assert.match(ciFactorySrc, /createKnowledgeServicesAdapter/)
  assert.doesNotMatch(ciFactorySrc, FORBIDDEN_CI_LE)
  console.log(
    'ok — Consumer Runtime encapsula KS; CI não importa Learning Engine',
  )

  // ── Direção de dependência ────────────────────────────────────────────────
  const publicBarrel = stripComments(read('knowledge_layer/index.ts'))
  assert.doesNotMatch(
    publicBarrel,
    /from\s+['"]@\/consumer_integration|createConsumerIntegrationRuntime|createLearningEngine/,
  )
  assert.doesNotMatch(
    publicBarrel,
    /from\s+['"]@\/learning_engine|createLearningEngine/,
  )

  for (const file of listTsFiles('knowledge_layer/search')) {
    assert.doesNotMatch(
      read(file),
      /from\s+['"]@\/consumer_integration|from\s+['"]@\/learning_engine/,
      `Search ↛ CI/LE: ${file}`,
    )
  }
  for (const file of listTsFiles('knowledge_layer/intelligence')) {
    assert.doesNotMatch(
      read(file),
      /from\s+['"]@\/consumer_integration|from\s+['"]@\/learning_engine/,
      `Intelligence ↛ CI/LE: ${file}`,
    )
  }

  assert.match(factorySrc, /createConsumerIntegrationRuntime/)
  assert.doesNotMatch(factorySrc, /createKnowledgeServices\b/)
  assert.doesNotMatch(factorySrc, /createSearchRuntime/)
  assert.doesNotMatch(factorySrc, /createIntelligenceRuntime/)
  console.log(
    'ok — direção Consumers → LE → CI → KS → Intelligence → Search → Foundation',
  )

  // ── Dashboard + Session + Coach + Review + Practice + Mentor via LE ─────────
  const dashView = await runtime.fulfillDashboard(NEED)
  assert.equal(dashView.metadata.wired, true)
  assert.equal(dashView.metadata.consumer, 'dashboard')

  const sessionView = await runtime.fulfillStudySession({
    ...NEED,
    session_id: null,
  })
  assert.equal(sessionView.metadata.wired, true)
  assert.equal(sessionView.metadata.consumer, 'study_session')

  const guidedViaSession = await runtime.fulfillStudySession({
    ...NEED,
    session_id: null,
    mode: 'guided',
  })
  assert.equal(guidedViaSession.metadata.mode, 'guided')
  assert.equal(guidedViaSession.metadata.guided_study, true)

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
  console.log(
    'ok — Dashboard + Study Session + Coach + Review + Practice + Mentor via LE',
  )

  console.log(
    'ok — kl-ci-learning-engine (AT-CI-02) — PR-CI-03…09 Learning Engine Wiring',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
