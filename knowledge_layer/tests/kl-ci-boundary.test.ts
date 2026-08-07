/**
 * PR-CI-01…04 — Consumer Boundary (AT-CI-00).
 *
 * Valida isolamento do módulo Consumer Integration, barrels, ports
 * desacoplados, factories composição-only, preservação de Foundation /
 * Search / Intelligence.
 *
 * PR-CI-02: permite exclusivamente `@/knowledge_layer` (barrel);
 *           proíbe runtimes internos Search/Intelligence/Foundation.
 * PR-CI-03: LE → CI wired; CI ↛ LE.
 * PR-CI-09: Dashboard + Study Session + Coach + Review + Practice + Mentor
 *           funcionais; Guided Study via Session.
 * PR-CI-11: meta `consumer-integration-complete` (consolidação arquitetural).
 *
 * Executar: npm run test:kl-ci-boundary
 * Suite completa: npm run test:kl
 */
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

import {
  CI_CONTRACTS,
  CI_FACTORIES,
  CI_INTERNAL,
  CI_SERVICES,
  CI_TYPES,
  CONSUMER_INTEGRATION_RUNTIME,
  CONSUMER_INTEGRATION_RUNTIME_META,
  createConsumerIntegrationRuntime,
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

const CI_DIRS = [
  'consumer_integration/ports',
  'consumer_integration/services',
  'consumer_integration/factories',
  'consumer_integration/internal',
  'consumer_integration/types',
] as const

/** CI ↛ LE / Mentor / KL internals (barrel `@/knowledge_layer` é permitido). */
const FORBIDDEN_CI_IMPORT =
  /from\s+['"]@\/knowledge_layer\/[^'"]+['"]|from\s+['"](?:\.\.\/)+knowledge_layer(?:\/[^'"]*)?['"]|from\s+['"]@\/learning_engine(?:\/[^'"]*)?['"]|from\s+['"](?:\.\.\/)*learning_engine(?:\/[^'"]*)?['"]|from\s+['"](?:@\/)?(?:modules\/)?mentor[_-]ai(?:\/[^'"]*)?['"]/i

const FORBIDDEN_RUNTIME_SYMBOLS =
  /\b(createSearchRuntime|createIntelligenceRuntime|SEARCH_RUNTIME|KNOWLEDGE_INTELLIGENCE_RUNTIME|INTELLIGENCE_RUNTIME)\b/

const SQL_OR_DB =
  /from\s+['"]@\/lib\/supabase|createClient\(|\.from\(['"`]|(\b(select|insert|update|delete)\s+from\b)/i

const AGGREGATE_OR_REPO =
  /\b(KlVersionSnapshot|KlDocumentSnapshot|KlChunkSnapshot|KL_CORE_REPOSITORY|KL_PROCESSING_REPOSITORY|SourceRepository|DocumentRepository|VersionRepository|ChunkRepository|AssetRepository)\b/

const NEED = {
  intent: 'x',
  scope: { workspace_id: 'w', user_id: null, scope: null },
}

async function run() {
  // ── Estrutura do bounded context ──────────────────────────────────────────
  assert.equal(
    existsSync(join(root, 'consumer_integration/index.ts')),
    true,
  )
  assert.equal(
    existsSync(join(root, 'consumer_integration/runtime-meta.ts')),
    true,
  )
  for (const dir of CI_DIRS) {
    assert.equal(
      existsSync(join(root, dir)),
      true,
      `diretório Consumer Integration ausente: ${dir}`,
    )
    assert.equal(
      existsSync(join(root, dir, 'index.ts')),
      true,
      `barrel ausente: ${dir}/index.ts`,
    )
  }
  console.log('ok — bounded context consumer_integration/** presente')

  // ── Metadata do runtime ───────────────────────────────────────────────────
  assert.equal(
    CONSUMER_INTEGRATION_RUNTIME_META.status,
    'consumer-integration-complete',
  )
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.phase, 'PR-CI-11')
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
  assert.equal(
    CONSUMER_INTEGRATION_RUNTIME_META.foundation,
    'foundation-runtime-complete',
  )
  assert.equal(
    CONSUMER_INTEGRATION_RUNTIME_META.search,
    'search-runtime-complete',
  )
  assert.equal(
    CONSUMER_INTEGRATION_RUNTIME_META.intelligence,
    'intelligence-runtime-complete',
  )
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.learningEngine, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.knowledgeServices, true)
  assert.equal(CONSUMER_INTEGRATION_RUNTIME_META.mentorAi, true)
  assert.equal(
    CONSUMER_INTEGRATION_RUNTIME.status,
    'consumer-integration-complete',
  )
  assert.equal(CONSUMER_INTEGRATION_RUNTIME.pr, 'PR-CI-11')
  assert.equal(CONSUMER_INTEGRATION_RUNTIME.wired, true)
  assert.equal(CI_SERVICES.wired, true)
  assert.equal(CI_SERVICES.dashboard, true)
  assert.equal(CI_SERVICES.studySession, true)
  assert.equal(CI_SERVICES.guidedStudy, true)
  assert.equal(CI_SERVICES.coach, true)
  assert.equal(CI_SERVICES.review, true)
  assert.equal(CI_SERVICES.practice, true)
  assert.equal(CI_SERVICES.mentor, true)
  assert.equal(CI_SERVICES.phase, 'PR-CI-11')
  assert.equal(CI_SERVICES.knowledgeServices, true)
  assert.equal(CI_FACTORIES.composesOnly, true)
  assert.equal(CI_FACTORIES.phase, 'PR-CI-11')
  assert.equal(CI_FACTORIES.knowledgeServices, true)
  assert.equal(CI_FACTORIES.dashboard, true)
  assert.equal(CI_FACTORIES.studySession, true)
  assert.equal(CI_FACTORIES.guidedStudy, true)
  assert.equal(CI_FACTORIES.coach, true)
  assert.equal(CI_FACTORIES.review, true)
  assert.equal(CI_FACTORIES.practice, true)
  assert.equal(CI_FACTORIES.mentor, true)
  assert.equal(CI_FACTORIES.learningEngine, false)
  assert.equal(CI_CONTRACTS.exposesVectors, false)
  assert.equal(CI_CONTRACTS.exposesLearningEngine, false)
  assert.equal(CI_CONTRACTS.exposesKnowledgeServices, false)
  assert.equal(CI_CONTRACTS.consumesKnowledgeServices, true)
  assert.equal(CI_CONTRACTS.wiredToLearningEngine, true)
  assert.equal(CI_CONTRACTS.exposesSearch, false)
  assert.equal(CI_CONTRACTS.exposesIntelligence, false)
  assert.equal(CI_CONTRACTS.exposesFoundation, false)
  assert.equal(CI_TYPES.exposesAggregates, false)
  assert.equal(CI_INTERNAL.reserved, false)
  assert.equal(CI_INTERNAL.wired, false)
  assert.equal(CI_INTERNAL.knowledgeServices, true)
  console.log(
    'ok — metadata consumer-integration-complete (PR-CI-11)',
  )

  // ── Barrel do módulo Consumer Integration ─────────────────────────────────
  const barrel = read('consumer_integration/index.ts')
  const barrelCode = stripComments(barrel)
  assert.match(barrel, /Dependency Direction|NÃO importa/i)
  assert.match(barrelCode, /CONSUMER_INTEGRATION_RUNTIME/)
  assert.match(barrelCode, /createConsumerIntegrationRuntime/)
  assert.match(barrelCode, /DashboardConsumerPort/)
  assert.match(barrelCode, /StudySessionConsumerPort/)
  assert.match(barrelCode, /GuidedStudyConsumerPort/)
  assert.match(barrelCode, /CoachConsumerPort/)
  assert.match(barrelCode, /ReviewConsumerPort/)
  assert.match(barrelCode, /PracticeConsumerPort/)
  assert.match(barrelCode, /MentorConsumerPort/)
  assert.match(barrelCode, /KnowledgeServicesPort/)
  assert.match(barrelCode, /ConsumerRuntimePort/)
  assert.doesNotMatch(barrel, /export\s+\*\s+from/)
  assert.doesNotMatch(barrelCode, AGGREGATE_OR_REPO)
  assert.doesNotMatch(
    barrelCode,
    /export\s+\{\s*createKnowledgeServices\b/,
    'CI não reexporta createKnowledgeServices (sem segunda porta)',
  )
  console.log('ok — barrel do módulo Consumer Integration organizado')

  // ── Isolamento: CI ↛ LE / Mentor / KL internals (barrel KS ok) ─────────────
  const ciFiles = listTsFiles('consumer_integration')
  assert.ok(ciFiles.length >= 10, 'esperado código runtime em consumer_integration/')
  for (const file of ciFiles) {
    const src = read(file)
    const code = stripComments(src)
    assert.doesNotMatch(
      src,
      FORBIDDEN_CI_IMPORT,
      `Consumer Integration isolado — import proibido em ${file}`,
    )
    assert.doesNotMatch(
      code,
      FORBIDDEN_RUNTIME_SYMBOLS,
      `Consumer Integration sem símbolos de runtime interno: ${file}`,
    )
    assert.doesNotMatch(src, SQL_OR_DB, `Consumer Integration sem SQL/DB: ${file}`)
    assert.doesNotMatch(
      src,
      /from\s+['"]@\/(?:app|modules|components|services\/knowledge)/,
      `Consumer Integration ↛ Product UI/Contest: ${file}`,
    )
  }
  console.log(
    `ok — isolamento Consumer Integration (${ciFiles.length} arquivos; barrel KS apenas)`,
  )

  // ── Ports desacoplados ────────────────────────────────────────────────────
  const portFiles = listTsFiles('consumer_integration/ports')
  for (const file of portFiles) {
    const src = read(file)
    const code = stripComments(src)
    assert.doesNotMatch(
      src,
      /from\s+['"]\.\.\/(services|factories|internal)/,
      `Ports sem Services/Factories/Internal: ${file}`,
    )
    assert.doesNotMatch(
      code,
      AGGREGATE_OR_REPO,
      `Ports sem aggregates/repos: ${file}`,
    )
  }
  const expectedPorts = [
    'consumer_integration/ports/dashboard-consumer.port.ts',
    'consumer_integration/ports/study-session-consumer.port.ts',
    'consumer_integration/ports/guided-study-consumer.port.ts',
    'consumer_integration/ports/coach-consumer.port.ts',
    'consumer_integration/ports/review-consumer.port.ts',
    'consumer_integration/ports/practice-consumer.port.ts',
    'consumer_integration/ports/mentor-consumer.port.ts',
    'consumer_integration/ports/knowledge-services.port.ts',
    'consumer_integration/ports/consumer-runtime.port.ts',
  ]
  for (const rel of expectedPorts) {
    assert.equal(existsSync(join(root, rel)), true, `port ausente: ${rel}`)
  }
  console.log('ok — ports Consumer Integration desacoplados')

  // ── Consumers: todos wired (Dashboard…Mentor); Guided via Session ─────────
  const runtime = createConsumerIntegrationRuntime()
  assert.ok(runtime.dashboard, 'dashboard consumer composto')
  assert.ok(runtime.studySession, 'studySession consumer composto')
  assert.ok(runtime.guidedStudy, 'guidedStudy consumer composto')
  assert.ok(runtime.coach, 'coach consumer composto')
  assert.ok(runtime.review, 'review consumer composto')
  assert.ok(runtime.practice, 'practice consumer composto')
  assert.ok(runtime.mentor, 'mentor consumer composto')

  const dashView = await runtime.dashboard.fulfill(NEED)
  assert.equal(dashView.metadata.wired, true)
  assert.equal(dashView.metadata.consumer, 'dashboard')

  const sessionView = await runtime.studySession.fulfill({
    ...NEED,
    session_id: null,
  })
  assert.equal(sessionView.metadata.wired, true)
  assert.equal(sessionView.metadata.consumer, 'study_session')

  const guidedView = await runtime.guidedStudy.fulfill({
    ...NEED,
    session_id: null,
  })
  assert.equal(guidedView.metadata.wired, true)
  assert.equal(guidedView.metadata.consumer, 'guided_study')
  assert.equal(guidedView.metadata.via_study_session, true)
  assert.equal(guidedView.metadata.mode, 'guided')

  const coachView = await runtime.coach.fulfill(NEED)
  assert.equal(coachView.metadata.wired, true)
  assert.equal(coachView.metadata.consumer, 'coach')

  const reviewView = await runtime.review.fulfill(NEED)
  assert.equal(reviewView.metadata.wired, true)
  assert.equal(reviewView.metadata.consumer, 'review')

  const practiceView = await runtime.practice.fulfill(NEED)
  assert.equal(practiceView.metadata.wired, true)
  assert.equal(practiceView.metadata.consumer, 'practice')

  const mentorView = await runtime.mentor.fulfill(NEED)
  assert.equal(mentorView.metadata.wired, true)
  assert.equal(mentorView.metadata.consumer, 'mentor')
  assert.equal(mentorView.runtime_status.knowledge_services, true)

  const serviceFiles = listTsFiles('consumer_integration/services')
  for (const file of serviceFiles) {
    if (file.endsWith('errors.ts') || file.endsWith('index.ts')) continue
    const src = stripComments(read(file))
    const isDashboard = file.endsWith('dashboard.consumer.ts')
    const isSession =
      file.endsWith('study-session.consumer.ts') ||
      file.endsWith('study-session.fulfill.ts')
    const isGuided = file.endsWith('guided-study.consumer.ts')
    const isCoach = file.endsWith('coach.consumer.ts')
    const isReview = file.endsWith('review.consumer.ts')
    const isPractice = file.endsWith('practice.consumer.ts')
    const isMentor = file.endsWith('mentor.consumer.ts')
    assert.match(
      src,
      /ConsumerKnowledgeDeps|knowledgeServices|KnowledgeServices/,
      `consumer/helper recebe KS: ${file}`,
    )
    assert.doesNotMatch(
      src,
      /\b(rankBy|cosine|bm25|openai|llm|prompt|embed\(|mastery|spaced.?repetition)\b/i,
      `consumer sem algoritmo/IA: ${file}`,
    )
    if (isDashboard) {
      assert.doesNotMatch(src, /notWired/, `DashboardConsumer funcional: ${file}`)
      assert.match(src, /\.recommendation\.recommend/)
      assert.match(src, /\.derived\.summary/)
      assert.match(src, /getRuntimeStatus/)
      assert.doesNotMatch(
        src,
        /\.(search|assembleContext|interpret)\s*\(/,
        `DashboardConsumer sem Search/Interpret direto: ${file}`,
      )
    } else if (isSession) {
      assert.doesNotMatch(src, /notWired/, `StudySession funcional: ${file}`)
      if (file.endsWith('study-session.fulfill.ts')) {
        assert.match(src, /\.retrieval\.retrieve/)
        assert.match(src, /\.context\.assembleContext/)
        assert.match(src, /\.recommendation\.recommend/)
        assert.match(src, /\.derived\.summary/)
        assert.doesNotMatch(
          src,
          /\.search\.(search|locate)\s*\(|\.search\s*\(/,
          `StudySession sem Search direto: ${file}`,
        )
      }
    } else if (isGuided) {
      assert.doesNotMatch(src, /notWired/, `Guided Study via Session: ${file}`)
      assert.match(src, /fulfillStudySessionNeed|mode:\s*['"]guided['"]/)
      assert.match(src, /via_study_session:\s*true/)
      assert.doesNotMatch(
        src,
        /\.(search|retrieve|assembleContext|interpret|recommend)\s*\(/,
        `Guided Study sem KS próprio: ${file}`,
      )
    } else if (isCoach) {
      assert.doesNotMatch(src, /notWired/, `CoachConsumer funcional: ${file}`)
      assert.match(src, /\.recommendation\.recommend/)
      assert.match(src, /\.derived\.summary/)
      assert.match(src, /\.derived\.graph/)
      assert.match(src, /getRuntimeStatus/)
      assert.doesNotMatch(
        src,
        /\.(search|retrieve|assembleContext|interpret)\s*\(/,
        `CoachConsumer sem Search/Retrieve/Interpret direto: ${file}`,
      )
    } else if (isReview || isPractice) {
      assert.doesNotMatch(
        src,
        /notWired/,
        `${isReview ? 'Review' : 'Practice'}Consumer funcional: ${file}`,
      )
      assert.match(src, /\.recommendation\.recommend/)
      assert.match(src, /\.derived\.summary/)
      assert.match(src, /getRuntimeStatus/)
      assert.doesNotMatch(
        src,
        /\.(search|retrieve|assembleContext|interpret)\s*\(/,
        `${isReview ? 'Review' : 'Practice'}Consumer sem Search/Retrieve/Interpret direto: ${file}`,
      )
    } else if (isMentor) {
      assert.doesNotMatch(src, /notWired/, `MentorConsumer funcional: ${file}`)
      assert.match(src, /\.retrieval\.retrieve/)
      assert.match(src, /\.context\.assembleContext/)
      assert.match(src, /\.recommendation\.recommend/)
      assert.match(src, /\.derived\.summary/)
      assert.match(src, /\.derived\.graph/)
      assert.match(src, /getRuntimeStatus/)
      assert.doesNotMatch(
        src,
        /\.search\.(search|locate)\s*\(|\.search\s*\(/,
        `MentorConsumer sem Search direto: ${file}`,
      )
      assert.doesNotMatch(
        src,
        /\.interpret\s*\(|intelligence\.interpret/,
        `MentorConsumer sem Interpretation direto: ${file}`,
      )
    } else {
      assert.fail(`consumer inesperado sem branch de asserção: ${file}`)
    }
  }
  console.log(
    'ok — Dashboard + Study Session (+ Guided) + Coach + Review + Practice + Mentor funcionais',
  )

  // ── Factories sem lógica ──────────────────────────────────────────────────
  const factorySrc = read(
    'consumer_integration/factories/create-consumer-integration-runtime.ts',
  )
  assert.match(factorySrc, /composição|compõe|composes/i)
  assert.match(factorySrc, /createConsumerIntegrationRuntime/)
  assert.match(factorySrc, /createKnowledgeServicesAdapter/)
  assert.match(factorySrc, /from\s+['"]\.\.\/services/)
  assert.doesNotMatch(stripComments(factorySrc), SQL_OR_DB)
  assert.doesNotMatch(
    stripComments(factorySrc),
    /\b(fulfill|recommend|interpret|search|wire)\s*\(/,
  )
  for (const file of serviceFiles) {
    assert.doesNotMatch(
      read(file),
      /from\s+['"]\.\.\/factories/,
      `ciclo Services → Factories: ${file}`,
    )
  }
  console.log('ok — factories composição-only; sem ciclo')

  // ── Foundation + Search + Intelligence + LE preservados ───────────────────
  const foundationMeta = read('knowledge_layer/services/runtime-meta.ts')
  assert.match(foundationMeta, /foundation-runtime-complete/)
  assert.doesNotMatch(foundationMeta, /consumer-integration/)

  const searchMeta = read('knowledge_layer/search/runtime-meta.ts')
  assert.match(searchMeta, /search-runtime-complete/)
  assert.doesNotMatch(searchMeta, /consumer-integration/)

  const intelligenceMeta = read('knowledge_layer/intelligence/runtime-meta.ts')
  assert.match(intelligenceMeta, /intelligence-runtime-complete/)
  assert.equal(
    intelligenceMeta.includes('consumersWired: false') ||
      intelligenceMeta.includes('consumersWired: false as const'),
    true,
  )
  assert.doesNotMatch(intelligenceMeta, /dashboard-consumer-wired/)
  assert.doesNotMatch(intelligenceMeta, /study-session-consumer-wired/)
  assert.doesNotMatch(intelligenceMeta, /coach-consumer-wired/)
  assert.doesNotMatch(intelligenceMeta, /review-consumer-wired/)
  assert.doesNotMatch(intelligenceMeta, /consumer-integration-complete/)

  const publicBarrel = stripComments(read('knowledge_layer/index.ts'))
  assert.doesNotMatch(publicBarrel, /from\s+['"]\.\/intelligence/)
  assert.doesNotMatch(
    publicBarrel,
    /\b(createIntelligenceRuntime|createSearchRuntime|CONSUMER_INTEGRATION_RUNTIME|createConsumerIntegrationRuntime|createLearningEngine)\b/,
  )
  assert.doesNotMatch(
    publicBarrel,
    /from\s+['"]@\/consumer_integration|from\s+['"]\.\.\/consumer_integration/,
  )

  const leBarrel = stripComments(read('learning_engine/index.ts'))
  assert.match(leBarrel, /createLearningEngine/)
  assert.doesNotMatch(
    leBarrel,
    /from\s+['"]@\/consumer_integration|CONSUMER_INTEGRATION_RUNTIME/,
  )
  assert.doesNotMatch(
    leBarrel,
    /export\s+\{[^}]*createConsumerIntegrationRuntime/,
    'LE não reexporta createConsumerIntegrationRuntime',
  )

  for (const file of ciFiles) {
    assert.doesNotMatch(
      read(file),
      /create\s+table\s+kl_/i,
      `Consumer Integration sem DDL: ${file}`,
    )
  }
  console.log(
    'ok — Foundation + Search + Intelligence + LE + KS barrel preservados',
  )

  console.log(
    'ok — kl-ci-boundary (AT-CI-00) — boundary Consumer Integration + PR-CI-11',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
