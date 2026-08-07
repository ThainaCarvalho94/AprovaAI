/**
 * PR-CI-02…04 — Knowledge Services Integration (AT-CI-01).
 *
 * Valida:
 * - Consumer Integration depende apenas de `@/knowledge_layer` (barrel);
 * - ausência de imports para runtimes internos (Search / Intelligence / Foundation);
 * - Knowledge Services injetado via factory + adapter thin;
 * - direção de dependência preservada;
 * - Dashboard + Study Session + Coach + Review + Practice + Mentor funcionais;
 *   Guided Study via Session (PR-CI-05/09); meta PR-CI-11.
 *
 * Executar: npm run test:kl-ci-ks
 * Suite completa: npm run test:kl
 */
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

import { createKnowledgeServices } from '@/knowledge_layer'
import {
  CI_CONTRACTS,
  CI_FACTORIES,
  CI_INTERNAL,
  CI_SERVICES,
  CONSUMER_INTEGRATION_RUNTIME,
  CONSUMER_INTEGRATION_RUNTIME_META,
  createConsumerIntegrationRuntime,
  createKnowledgeServicesAdapter,
} from '../../consumer_integration'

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

/** Subpaths KL / LE / Mentor — proibidos em Consumer Integration. */
const FORBIDDEN_INTERNAL_IMPORT =
  /from\s+['"]@\/knowledge_layer\/(?:search|intelligence|core|processing|repositories|internal|services|ports|factories|types|constants|utils|persistence|domain)(?:\/[^'"]*)?['"]|from\s+['"](?:\.\.\/)+knowledge_layer\/(?:search|intelligence|core|processing|repositories|internal)(?:\/[^'"]*)?['"]|from\s+['"]@\/learning_engine(?:\/[^'"]*)?['"]|from\s+['"](?:\.\.\/)*learning_engine(?:\/[^'"]*)?['"]/i

const FORBIDDEN_RUNTIME_FACTORY =
  /\b(createSearchRuntime|createIntelligenceRuntime)\b/

const BARREL_KS_IMPORT =
  /from\s+['"]@\/knowledge_layer['"]/

const NEED = {
  intent: 'at-ci-01',
  scope: { workspace_id: 'ws-ci-01', user_id: null, scope: null },
}

async function run() {
  // ── Artefatos estruturais PR-CI-02 ────────────────────────────────────────
  for (const rel of [
    'consumer_integration/ports/knowledge-services.port.ts',
    'consumer_integration/internal/knowledge-services.adapter.ts',
    'consumer_integration/factories/create-consumer-integration-runtime.ts',
  ]) {
    assert.equal(existsSync(join(root, rel)), true, `ausente: ${rel}`)
  }
  console.log('ok — artefatos PR-CI-02 (port + adapter + factory) presentes')

  // ── Metadata: KS estrutural; LE wired; Dashboard wired ────────────────────
  assert.equal(
    CONSUMER_INTEGRATION_RUNTIME_META.status,
    'consumer-integration-complete',
  )
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.phase, 'PR-CI-11')
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.knowledgeServices, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.learningEngine, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.wired, true)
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
  assert.equal(
    CONSUMER_INTEGRATION_RUNTIME_META.consumersWired.guidedStudy,
    true,
  )
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.consumersWired.coach, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.consumersWired.review, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.consumersWired.practice, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.consumersWired.mentor, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME.pr, 'PR-CI-11')
  assert.equal(CI_SERVICES.knowledgeServices, true)
  assert.equal(CI_SERVICES.wired, true)
  assert.equal(CI_SERVICES.dashboard, true)
  assert.equal(CI_SERVICES.studySession, true)
  assert.equal(CI_SERVICES.coach, true)
  assert.equal(CI_SERVICES.review, true)
  assert.equal(CI_SERVICES.practice, true)
  assert.equal(CI_SERVICES.mentor, true)
  assert.equal(CI_FACTORIES.knowledgeServices, true)
  assert.equal(CI_FACTORIES.dashboard, true)
  assert.equal(CI_FACTORIES.studySession, true)
  assert.equal(CI_FACTORIES.coach, true)
  assert.equal(CI_FACTORIES.review, true)
  assert.equal(CI_FACTORIES.practice, true)
  assert.equal(CI_FACTORIES.learningEngine, false)
  assert.equal(CI_INTERNAL.knowledgeServices, true)
  assert.equal(CI_INTERNAL.learningEngine, false)
  assert.equal(CI_INTERNAL.search, false)
  assert.equal(CI_INTERNAL.intelligence, false)
  assert.equal(CI_INTERNAL.foundation, false)
  assert.equal(CI_CONTRACTS.consumesKnowledgeServices, true)
  assert.equal(CI_CONTRACTS.exposesKnowledgeServices, false)
  assert.equal(CI_CONTRACTS.wiredToLearningEngine, true)
  assert.equal(CI_CONTRACTS.exposesSearch, false)
  assert.equal(CI_CONTRACTS.exposesIntelligence, false)
  assert.equal(CI_CONTRACTS.exposesFoundation, false)
  console.log(
    'ok — metadata KS+LE; Dashboard + Study Session + Coach + Review + Practice + Mentor wired',
  )

  // ── CI depende apenas do barrel `@/knowledge_layer` ───────────────────────
  const ciFiles = listTsFiles('consumer_integration')
  let barrelImportCount = 0
  for (const file of ciFiles) {
    const src = read(file)
    const code = stripComments(src)
    assert.doesNotMatch(
      src,
      FORBIDDEN_INTERNAL_IMPORT,
      `CI ↛ runtimes internos / LE: ${file}`,
    )
    assert.doesNotMatch(
      code,
      FORBIDDEN_RUNTIME_FACTORY,
      `CI sem createSearchRuntime/createIntelligenceRuntime: ${file}`,
    )
    if (BARREL_KS_IMPORT.test(code)) {
      barrelImportCount += 1
    }
  }
  assert.ok(
    barrelImportCount >= 2,
    `esperado ≥2 imports do barrel @/knowledge_layer (port/adapter/factory); got ${barrelImportCount}`,
  )

  const portSrc = stripComments(
    read('consumer_integration/ports/knowledge-services.port.ts'),
  )
  assert.match(portSrc, BARREL_KS_IMPORT)
  assert.match(portSrc, /KnowledgeServices/)
  assert.doesNotMatch(portSrc, /export\s+type\s+Kl\w+\s*=/)

  const adapterSrc = stripComments(
    read('consumer_integration/internal/knowledge-services.adapter.ts'),
  )
  assert.match(adapterSrc, BARREL_KS_IMPORT)
  assert.match(adapterSrc, /createKnowledgeServices/)
  assert.match(adapterSrc, /createKnowledgeServicesAdapter/)
  assert.doesNotMatch(
    adapterSrc,
    /\.(search|retrieve|assembleContext|interpret|recommend)\s*\(/,
  )
  console.log(
    `ok — CI depende apenas de @/knowledge_layer (${barrelImportCount} arquivos; sem internals)`,
  )

  // ── Factory injeta KS via adapter thin ────────────────────────────────────
  const factorySrc = stripComments(
    read(
      'consumer_integration/factories/create-consumer-integration-runtime.ts',
    ),
  )
  assert.match(factorySrc, /createKnowledgeServicesAdapter/)
  assert.match(factorySrc, /knowledgeServices/)
  assert.match(
    factorySrc,
    /createDashboardConsumer\(\s*\{\s*knowledgeServices/,
  )
  assert.match(
    factorySrc,
    /createMentorConsumer\(\s*\{\s*knowledgeServices/,
  )
  assert.doesNotMatch(factorySrc, FORBIDDEN_RUNTIME_FACTORY)
  assert.doesNotMatch(
    factorySrc,
    /from\s+['"]@\/learning_engine/,
  )

  const kl = createKnowledgeServices()
  const adapted = createKnowledgeServicesAdapter({ knowledgeServices: kl })
  assert.equal(adapted, kl, 'adapter thin preserva instância injetada')
  assert.equal(typeof adapted.getRuntimeStatus, 'function')
  assert.equal(typeof adapted.recommendation.recommend, 'function')
  assert.equal(typeof adapted.intelligence.interpret, 'function')
  assert.equal(typeof adapted.context.assembleContext, 'function')
  assert.equal(typeof adapted.derived.summary, 'function')

  const defaultAdapted = createKnowledgeServicesAdapter()
  assert.equal(typeof defaultAdapted.getRuntimeStatus, 'function')
  const status = defaultAdapted.getRuntimeStatus()
  assert.equal(status.publicDoor, 'knowledge-services')
  assert.equal(status.consumersWired, false)
  console.log('ok — factory + adapter thin injetam Knowledge Services')

  // ── Direção de dependência ────────────────────────────────────────────────
  const publicBarrel = stripComments(read('knowledge_layer/index.ts'))
  assert.doesNotMatch(
    publicBarrel,
    /from\s+['"]@\/consumer_integration|createConsumerIntegrationRuntime|CONSUMER_INTEGRATION_RUNTIME/,
  )
  const leBarrel = stripComments(read('learning_engine/index.ts'))
  assert.doesNotMatch(
    leBarrel,
    /from\s+['"]@\/consumer_integration|createConsumerIntegrationRuntime/,
  )
  assert.match(leBarrel, /createLearningEngine/)
  for (const file of listTsFiles('knowledge_layer/search')) {
    assert.doesNotMatch(
      read(file),
      /from\s+['"]@\/consumer_integration|from\s+['"]\.\.\/\.\.\/consumer_integration/,
      `Search ↛ CI: ${file}`,
    )
  }
  for (const file of listTsFiles('knowledge_layer/intelligence')) {
    assert.doesNotMatch(
      read(file),
      /from\s+['"]@\/consumer_integration|from\s+['"]\.\.\/\.\.\/consumer_integration/,
      `Intelligence ↛ CI: ${file}`,
    )
  }
  console.log(
    'ok — direção Consumers → LE → CI → KS → Intelligence → Search → Foundation',
  )

  // ── Dashboard + Session + Coach + Review + Practice + Mentor wired ──────────
  const runtime = createConsumerIntegrationRuntime({
    knowledgeServices: kl,
  })
  const dashView = await runtime.dashboard.fulfill(NEED)
  assert.equal(dashView.metadata.wired, true)
  assert.equal(dashView.metadata.knowledge_services, true)

  const sessionView = await runtime.studySession.fulfill({
    ...NEED,
    session_id: null,
  })
  assert.equal(sessionView.metadata.wired, true)
  assert.equal(sessionView.metadata.knowledge_services, true)

  const guidedView = await runtime.guidedStudy.fulfill({
    ...NEED,
    session_id: null,
  })
  assert.equal(guidedView.metadata.via_study_session, true)

  const coachView = await runtime.coach.fulfill(NEED)
  assert.equal(coachView.metadata.wired, true)
  assert.equal(coachView.metadata.knowledge_services, true)

  const reviewView = await runtime.review.fulfill(NEED)
  assert.equal(reviewView.metadata.wired, true)
  assert.equal(reviewView.metadata.knowledge_services, true)

  const practiceView = await runtime.practice.fulfill(NEED)
  assert.equal(practiceView.metadata.wired, true)
  assert.equal(practiceView.metadata.knowledge_services, true)

  const mentorView = await runtime.mentor.fulfill(NEED)
  assert.equal(mentorView.metadata.wired, true)
  assert.equal(mentorView.metadata.knowledge_services, true)
  assert.equal(mentorView.metadata.consumer, 'mentor')

  for (const file of listTsFiles('consumer_integration/services')) {
    if (file.endsWith('errors.ts') || file.endsWith('index.ts')) continue
    const src = stripComments(read(file))
    const isDashboard = file.endsWith('dashboard.consumer.ts')
    const isSessionConsumer = file.endsWith('study-session.consumer.ts')
    const isSessionFulfill = file.endsWith('study-session.fulfill.ts')
    const isGuided = file.endsWith('guided-study.consumer.ts')
    const isCoach = file.endsWith('coach.consumer.ts')
    const isReview = file.endsWith('review.consumer.ts')
    const isPractice = file.endsWith('practice.consumer.ts')
    const isMentor = file.endsWith('mentor.consumer.ts')
    if (isSessionFulfill) {
      assert.match(src, /KnowledgeServices/)
      assert.match(src, /retrieval\.retrieve|context\.assembleContext/)
      assert.doesNotMatch(
        src,
        /\.search\.(search|locate)\s*\(/,
        `StudySession fulfill sem Search direto: ${file}`,
      )
      continue
    }
    assert.match(src, /deps:\s*ConsumerKnowledgeDeps/)
    if (isDashboard) {
      assert.doesNotMatch(src, /void\s+deps\.knowledgeServices/)
      assert.match(
        src,
        /recommendation\.recommend|derived\.summary|getRuntimeStatus/,
      )
      assert.doesNotMatch(
        src,
        /deps\.knowledgeServices\.(search|intelligence|documents)\b/,
        `DashboardConsumer sem Search/Intelligence/Documents: ${file}`,
      )
    } else if (isSessionConsumer || isGuided) {
      assert.doesNotMatch(src, /void\s+deps\.knowledgeServices/)
      assert.doesNotMatch(src, /notWired/)
      assert.doesNotMatch(
        src,
        /deps\.knowledgeServices\.(search|intelligence|documents)\b/,
        `Session/Guided sem Search/Intelligence/Documents: ${file}`,
      )
    } else if (isCoach) {
      assert.doesNotMatch(src, /void\s+deps\.knowledgeServices/)
      assert.doesNotMatch(src, /notWired/)
      assert.match(
        src,
        /recommendation\.recommend|derived\.summary|derived\.graph|getRuntimeStatus/,
      )
      assert.doesNotMatch(
        src,
        /deps\.knowledgeServices\.(search|intelligence|documents)\b/,
        `CoachConsumer sem Search/Intelligence/Documents: ${file}`,
      )
    } else if (isReview || isPractice) {
      assert.doesNotMatch(src, /void\s+deps\.knowledgeServices/)
      assert.doesNotMatch(src, /notWired/)
      assert.match(
        src,
        /recommendation\.recommend|derived\.summary|getRuntimeStatus/,
      )
      assert.doesNotMatch(
        src,
        /deps\.knowledgeServices\.(search|intelligence|documents)\b/,
        `Review/Practice sem Search/Intelligence/Documents: ${file}`,
      )
    } else if (isMentor) {
      assert.doesNotMatch(src, /void\s+deps\.knowledgeServices/)
      assert.doesNotMatch(src, /notWired/)
      assert.match(src, /retrieval\.retrieve|context\.assembleContext/)
      assert.match(
        src,
        /recommendation\.recommend|derived\.summary|derived\.graph|getRuntimeStatus/,
      )
      assert.doesNotMatch(
        src,
        /deps\.knowledgeServices\.(search|intelligence|documents)\b/,
        `MentorConsumer sem Search/Intelligence/Documents: ${file}`,
      )
    } else {
      assert.fail(`consumer inesperado sem branch de asserção: ${file}`)
    }
  }
  console.log(
    'ok — Dashboard + Study Session + Coach + Review + Practice + Mentor wired via KS',
  )

  console.log(
    'ok — kl-ci-knowledge-services (AT-CI-01) — KS Integration + PR-CI-11 meta',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
