/**
 * PR-INT-01 — Intelligence Boundary & Module Skeleton (AT-INT-00).
 * Atualizado sob PR-INT-11 (meta intelligence-runtime-complete).
 *
 * Valida isolamento do bounded context Intelligence, barrels, ports
 * desacoplados, factories composição-only e preservação da Foundation
 * Runtime e do Search Runtime.
 *
 * Executar: npm run test:kl-intelligence-boundary
 * Suite Intelligence: npm run test:kl-intelligence
 * Suite completa: npm run test:kl
 */
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

import {
  createIntelligenceRuntime,
  INTELLIGENCE_RUNTIME_META,
  KlIntelligenceError,
  KL_INTELLIGENCE_CONTRACTS,
  KL_INTELLIGENCE_FACTORIES,
  KL_INTELLIGENCE_SERVICES,
  KNOWLEDGE_INTELLIGENCE_RUNTIME,
} from '../intelligence'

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

const INT_DIRS = [
  'knowledge_layer/intelligence/ports',
  'knowledge_layer/intelligence/services',
  'knowledge_layer/intelligence/factories',
  'knowledge_layer/intelligence/internal',
  'knowledge_layer/intelligence/types',
] as const

const FORBIDDEN_INT_IMPORT =
  /from\s+['"](?:\.\.\/)+(?:core|processing|repositories|search)(?:\/[^'"]*)?['"]|from\s+['"]@\/knowledge_layer\/(?:core|processing|repositories|search)(?:\/[^'"]*)?['"]|from\s+['"]@\/learning_engine(?:\/[^'"]*)?['"]|from\s+['"](?:\.\.\/)*learning_engine(?:\/[^'"]*)?['"]|from\s+['"][^'"]*mentor(?:[_/-]ai)?[^'"]*['"]/i

const SQL_OR_DB =
  /from\s+['"]@\/lib\/supabase|createClient\(|\.from\(['"`]|(\b(select|insert|update|delete)\s+from\b)/i

const AGGREGATE_OR_REPO =
  /\b(KlVersionSnapshot|KlDocumentSnapshot|KlChunkSnapshot|KL_CORE_REPOSITORY|KL_PROCESSING_REPOSITORY|SourceRepository|DocumentRepository|VersionRepository|ChunkRepository|AssetRepository)\b/

const NEED = {
  intent: 'x',
  scope: { workspace_id: 'w', scope: null },
}

async function run() {
  // ── Estrutura do bounded context ──────────────────────────────────────────
  assert.equal(
    existsSync(join(root, 'knowledge_layer/intelligence/index.ts')),
    true,
  )
  assert.equal(
    existsSync(join(root, 'knowledge_layer/intelligence/runtime-meta.ts')),
    true,
  )
  for (const dir of INT_DIRS) {
    assert.equal(
      existsSync(join(root, dir)),
      true,
      `diretório Intelligence ausente: ${dir}`,
    )
    assert.equal(
      existsSync(join(root, dir, 'index.ts')),
      true,
      `barrel ausente: ${dir}/index.ts`,
    )
  }
  console.log('ok — bounded context intelligence/** skeleton presente')

  // ── Metadata do runtime ───────────────────────────────────────────────────
  assert.equal(
    INTELLIGENCE_RUNTIME_META.status,
    'intelligence-runtime-complete',
  )
  assert.equal(INTELLIGENCE_RUNTIME_META.phase, 'PR-INT-11')
  assert.equal(INTELLIGENCE_RUNTIME_META.derivedLifecycle, true)
  assert.equal(INTELLIGENCE_RUNTIME_META.wired, true)
  assert.equal(INTELLIGENCE_RUNTIME_META.consumersWired, false)
  assert.equal(INTELLIGENCE_RUNTIME_META.persistence, true)
  assert.equal(INTELLIGENCE_RUNTIME_META.organizational, true)
  assert.equal(INTELLIGENCE_RUNTIME_META.interpretation, true)
  assert.equal(INTELLIGENCE_RUNTIME_META.recommendation, true)
  assert.equal(INTELLIGENCE_RUNTIME_META.signalFamilies, true)
  assert.equal(INTELLIGENCE_RUNTIME_META.signalFamiliesB, true)
  assert.equal(INTELLIGENCE_RUNTIME_META.ai, false)
  assert.equal(INTELLIGENCE_RUNTIME_META.learningEngine, false)
  assert.equal(INTELLIGENCE_RUNTIME_META.mentorAi, false)
  assert.equal(
    KNOWLEDGE_INTELLIGENCE_RUNTIME.status,
    'intelligence-runtime-complete',
  )
  assert.equal(
    KNOWLEDGE_INTELLIGENCE_RUNTIME.foundation,
    'foundation-runtime-complete',
  )
  assert.equal(
    KNOWLEDGE_INTELLIGENCE_RUNTIME.search,
    'search-runtime-complete',
  )
  assert.equal(KNOWLEDGE_INTELLIGENCE_RUNTIME.pr, 'PR-INT-11')
  assert.equal(KNOWLEDGE_INTELLIGENCE_RUNTIME.wired, true)
  assert.equal(KL_INTELLIGENCE_SERVICES.wired, true)
  assert.equal(KL_INTELLIGENCE_SERVICES.organizationalRuntime, true)
  assert.equal(KL_INTELLIGENCE_SERVICES.intelligenceRuntime, true)
  assert.equal(KL_INTELLIGENCE_SERVICES.signalFamiliesRuntime, true)
  assert.equal(KL_INTELLIGENCE_SERVICES.signalFamiliesBRuntime, true)
  assert.equal(KL_INTELLIGENCE_SERVICES.recommendationRuntime, true)
  assert.equal(KL_INTELLIGENCE_SERVICES.derivedLifecycleRuntime, true)
  assert.equal(KL_INTELLIGENCE_SERVICES.phase, 'PR-INT-11')
  assert.equal(KL_INTELLIGENCE_FACTORIES.composesOnly, true)
  assert.equal(KL_INTELLIGENCE_FACTORIES.phase, 'PR-INT-11')
  assert.equal(KL_INTELLIGENCE_CONTRACTS.exposesVectors, false)
  assert.equal(KL_INTELLIGENCE_CONTRACTS.exposesIndexRows, false)
  assert.equal(KL_INTELLIGENCE_CONTRACTS.exposesAsset, false)
  assert.equal(KL_INTELLIGENCE_CONTRACTS.exposesLearningEngine, false)
  assert.equal(KL_INTELLIGENCE_CONTRACTS.interpretation, true)
  assert.equal(KL_INTELLIGENCE_CONTRACTS.signalFamilies, true)
  assert.equal(KL_INTELLIGENCE_CONTRACTS.signalFamiliesB, true)
  assert.equal(KL_INTELLIGENCE_CONTRACTS.recommendation, true)
  assert.equal(KL_INTELLIGENCE_CONTRACTS.derivedLifecycle, true)
  assert.equal(KL_INTELLIGENCE_CONTRACTS.phase, 'PR-INT-11')
  console.log(
    'ok — metadata intelligence-runtime-complete (PR-INT-11)',
  )

  // ── Barrel do módulo Intelligence ─────────────────────────────────────────
  const barrel = read('knowledge_layer/intelligence/index.ts')
  const barrelCode = stripComments(barrel)
  assert.match(barrel, /Applications NÃO importam|Boundary Freeze/i)
  assert.match(barrelCode, /KNOWLEDGE_INTELLIGENCE_RUNTIME/)
  assert.match(barrelCode, /createIntelligenceRuntime/)
  assert.match(barrelCode, /OrganizationalKnowledgeServicePort/)
  assert.match(barrelCode, /IntelligenceServicePort/)
  assert.match(barrelCode, /InterpretationServicePort/)
  assert.match(barrelCode, /RecommendationServicePort/)
  assert.match(barrelCode, /DerivedIntelligenceServicePort/)
  assert.match(barrelCode, /SignalsServicePort/)
  assert.match(barrelCode, /RankingServicePort/)
  assert.match(barrelCode, /EvidenceServicePort/)
  assert.match(barrelCode, /ConfidenceServicePort/)
  assert.match(barrelCode, /PriorityServicePort/)
  assert.match(barrelCode, /WeaknessServicePort/)
  assert.match(barrelCode, /ReviewServicePort/)
  assert.doesNotMatch(barrel, /export\s+\*\s+from/)
  assert.doesNotMatch(barrelCode, AGGREGATE_OR_REPO)
  console.log('ok — barrel do módulo Intelligence organizado')

  // ── Isolamento: Intelligence ↛ core/processing/repos/search/LE/Mentor ─────
  const intFiles = listTsFiles('knowledge_layer/intelligence')
  assert.ok(intFiles.length >= 10, 'esperado código runtime em intelligence/')
  for (const file of intFiles) {
    const src = read(file)
    assert.doesNotMatch(
      src,
      FORBIDDEN_INT_IMPORT,
      `Intelligence isolado — import proibido em ${file}`,
    )
    assert.doesNotMatch(src, SQL_OR_DB, `Intelligence sem SQL/DB: ${file}`)
    assert.doesNotMatch(
      src,
      /from\s+['"]@\/(?:app|modules|components|services\/knowledge)/,
      `Intelligence ↛ Consumers/Contest: ${file}`,
    )
  }
  console.log(
    `ok — isolamento Intelligence (${intFiles.length} arquivos; sem core/processing/repos/search/LE/Mentor)`,
  )

  // ── Ports desacoplados ────────────────────────────────────────────────────
  const portFiles = listTsFiles('knowledge_layer/intelligence/ports')
  for (const file of portFiles) {
    const src = read(file)
    const code = stripComments(src)
    assert.doesNotMatch(
      src,
      /from\s+['"]\.\.\/(services|factories|internal|core|processing|repositories|search)/,
      `Ports sem Domain/Services/Search/Repos: ${file}`,
    )
    assert.doesNotMatch(
      code,
      AGGREGATE_OR_REPO,
      `Ports sem aggregates/repos: ${file}`,
    )
    assert.doesNotMatch(
      code,
      /\b(embedding_vector|pgvector|search_index_payload|storage_path|asset_path|kl_core|kl_search)\b/i,
      `Ports sem embeddings/índices/kl_core/kl_search: ${file}`,
    )
  }
  const expectedPorts = [
    'knowledge_layer/intelligence/ports/organizational.port.ts',
    'knowledge_layer/intelligence/ports/intelligence.port.ts',
    'knowledge_layer/intelligence/ports/interpretation.port.ts',
    'knowledge_layer/intelligence/ports/recommendation.port.ts',
    'knowledge_layer/intelligence/ports/derived.port.ts',
    'knowledge_layer/intelligence/ports/signals.port.ts',
    'knowledge_layer/intelligence/ports/ranking.port.ts',
    'knowledge_layer/intelligence/ports/evidence.port.ts',
    'knowledge_layer/intelligence/ports/confidence.port.ts',
    'knowledge_layer/intelligence/ports/priority.port.ts',
    'knowledge_layer/intelligence/ports/weakness.port.ts',
    'knowledge_layer/intelligence/ports/review.port.ts',
  ]
  for (const rel of expectedPorts) {
    assert.equal(existsSync(join(root, rel)), true, `port ausente: ${rel}`)
  }
  console.log('ok — ports Intelligence desacoplados')

  // ── Services: org + interpret + signals A/B + recommendation + derived ────
  const runtime = createIntelligenceRuntime()
  assert.ok(runtime.organizational, 'organizational service composto')
  assert.ok(runtime.intelligence, 'interpretation service composto')
  assert.ok(runtime.signals, 'signals service composto')
  assert.ok(runtime.recommendation, 'recommendation service composto')
  assert.ok(runtime.derived, 'derived intelligence service composto')
  const subject = await runtime.organizational.createSubject({
    workspace_id: 'w',
    name: 'Boundary Subject',
  })
  assert.equal(subject.status, 'active')
  assert.ok(await runtime.organizational.resolveSubject(subject.subject_id))

  const interpreted = await runtime.intelligence.interpret(NEED)
  assert.equal(interpreted.empty, true)
  assert.equal(Array.isArray(interpreted.concepts), true)
  assert.equal(Array.isArray(interpreted.references), true)
  assert.equal(Array.isArray(interpreted.relations), true)
  assert.equal(Array.isArray(interpreted.evidence), true)
  assert.equal('signals' in interpreted, false)
  assert.equal('recommendations' in interpreted, false)

  const signalBundle = runtime.signals.buildSignalBundle(interpreted)
  assert.equal(signalBundle.empty, true)
  assert.equal(Array.isArray(signalBundle.evidence), true)
  assert.equal(Array.isArray(signalBundle.confidence), true)
  assert.equal(Array.isArray(signalBundle.ranking), true)
  assert.equal(Array.isArray(signalBundle.priority), true)
  assert.equal(Array.isArray(signalBundle.weakness), true)
  assert.equal(Array.isArray(signalBundle.review), true)
  assert.equal(signalBundle.metadata.recommendation, false)
  assert.equal(signalBundle.metadata.priority, true)
  assert.equal(signalBundle.metadata.weakness, true)
  assert.equal(signalBundle.metadata.review, true)
  assert.equal(signalBundle.metadata.ai, false)
  assert.deepEqual(
    await runtime.evidence.evidence(interpreted),
    signalBundle.evidence,
  )
  assert.deepEqual(
    await runtime.confidence.assess(interpreted),
    signalBundle.confidence,
  )
  assert.deepEqual(
    await runtime.ranking.rank(interpreted),
    signalBundle.ranking,
  )
  assert.deepEqual(
    await runtime.priority.prioritize(interpreted),
    signalBundle.priority,
  )
  assert.deepEqual(
    await runtime.weakness.detect(interpreted),
    signalBundle.weakness,
  )
  assert.deepEqual(
    await runtime.review.review(interpreted),
    signalBundle.review,
  )

  await assert.rejects(
    () => runtime.recommendation.recommend(NEED as never),
    (err: unknown) =>
      err instanceof KlIntelligenceError && err.code === 'INVALID_INPUT',
    'RecommendationService.recommend exige signal_bundle',
  )
  const recommended = await runtime.recommendation.recommend({
    ...NEED,
    signal_bundle: signalBundle,
  })
  assert.equal(recommended.empty, true)
  assert.equal(recommended.metadata.ai, false)
  assert.equal(recommended.metadata.learning_engine, false)

  const derivedSummary = await runtime.derived.buildSummary({
    workspace_id: 'w',
    scope: null,
    interpretation: interpreted,
    recommendation: recommended,
  })
  assert.equal(derivedSummary.status, 'pending')
  assert.equal(derivedSummary.metadata.ai, false)
  const derivedActive = await runtime.derived.activate({
    kind: 'summary',
    id: derivedSummary.summary_id,
  })
  assert.equal(derivedActive.status, 'active')

  const wiredServiceFiles = new Set([
    'knowledge_layer/intelligence/services/errors.ts',
    'knowledge_layer/intelligence/services/index.ts',
    'knowledge_layer/intelligence/services/organizational-knowledge.service.ts',
    'knowledge_layer/intelligence/services/interpretation.service.ts',
    'knowledge_layer/intelligence/services/intelligence.service.ts',
    'knowledge_layer/intelligence/services/signals.service.ts',
    'knowledge_layer/intelligence/services/evidence.service.ts',
    'knowledge_layer/intelligence/services/confidence.service.ts',
    'knowledge_layer/intelligence/services/ranking.service.ts',
    'knowledge_layer/intelligence/services/priority.service.ts',
    'knowledge_layer/intelligence/services/weakness.service.ts',
    'knowledge_layer/intelligence/services/review.service.ts',
    'knowledge_layer/intelligence/services/recommendation.service.ts',
    'knowledge_layer/intelligence/services/derived-intelligence.service.ts',
  ])
  const serviceFiles = listTsFiles('knowledge_layer/intelligence/services')
  for (const file of serviceFiles) {
    if (wiredServiceFiles.has(file)) {
      continue
    }
    const src = stripComments(read(file))
    assert.match(src, /notWired/, `service placeholder: ${file}`)
    assert.doesNotMatch(
      src,
      /\b(rankBy|cosine|bm25|openai|llm|prompt|embed\(|mastery|spaced.?repetition)\b/i,
      `service sem algoritmo/IA/LE: ${file}`,
    )
  }
  const orgServiceSrc = stripComments(
    read(
      'knowledge_layer/intelligence/services/organizational-knowledge.service.ts',
    ),
  )
  assert.doesNotMatch(
    orgServiceSrc,
    /\b(rankBy|cosine|bm25|openai|llm|prompt|embed\(|interpret|recommend)\b/i,
    'OrganizationalKnowledgeService sem algoritmo/IA/Recommendation',
  )
  const interpretationSrc = stripComments(
    read('knowledge_layer/intelligence/services/interpretation.service.ts'),
  )
  assert.doesNotMatch(
    interpretationSrc,
    /\b(rankBy|cosine|bm25|openai|llm|prompt|embed\(|recommend|mastery)\b/i,
    'InterpretationService sem algoritmo/IA/Recommendation',
  )
  const signalsSrc = stripComments(
    read('knowledge_layer/intelligence/services/signals.service.ts'),
  )
  assert.doesNotMatch(
    signalsSrc,
    /\b(rankBy|cosine|bm25|openai|llm|prompt|embed\(|mastery)\b/i,
    'SignalsService sem algoritmo/IA/LE',
  )
  const recommendationSrc = stripComments(
    read('knowledge_layer/intelligence/services/recommendation.service.ts'),
  )
  assert.doesNotMatch(
    recommendationSrc,
    /\b(rankBy|cosine|bm25|openai|llm|prompt|embed\(|mastery|spaced.?repetition)\b/i,
    'RecommendationService sem algoritmo/IA/LE',
  )
  const derivedSrc = stripComments(
    read(
      'knowledge_layer/intelligence/services/derived-intelligence.service.ts',
    ),
  )
  assert.doesNotMatch(
    derivedSrc,
    /\b(rankBy|cosine|bm25|openai|llm|prompt|embed\(|mastery|spaced.?repetition)\b/i,
    'DerivedIntelligenceService sem algoritmo/IA/LE',
  )
  assert.match(recommendationSrc, /evaluateSignals/)
  assert.match(recommendationSrc, /buildRecommendations/)
  console.log(
    'ok — Organizational + Interpretation + Signal Families A/B + Recommendation + Derived wired',
  )

  // ── Factories sem lógica ──────────────────────────────────────────────────
  const factorySrc = read(
    'knowledge_layer/intelligence/factories/create-intelligence-runtime.ts',
  )
  assert.match(factorySrc, /composição|compõe|composes/i)
  assert.match(factorySrc, /createIntelligenceRuntime/)
  assert.match(factorySrc, /from\s+['"]\.\.\/services/)
  assert.doesNotMatch(stripComments(factorySrc), SQL_OR_DB)
  assert.doesNotMatch(
    stripComments(factorySrc),
    /\b(interpret|recommend|emit|rank|evidence|assess|prioritize|detect|review)\s*\(/,
  )
  for (const file of serviceFiles) {
    assert.doesNotMatch(
      read(file),
      /from\s+['"]\.\.\/factories/,
      `ciclo Services → Factories: ${file}`,
    )
  }
  console.log('ok — factories composição-only; sem ciclo')

  // ── Foundation + Search Runtime intocados ─────────────────────────────────
  const foundationMeta = read('knowledge_layer/services/runtime-meta.ts')
  assert.match(foundationMeta, /foundation-runtime-complete/)
  assert.doesNotMatch(foundationMeta, /intelligence-runtime/)

  const searchMeta = read('knowledge_layer/search/runtime-meta.ts')
  assert.match(searchMeta, /search-runtime-complete/)
  assert.doesNotMatch(searchMeta, /intelligence-runtime/)

  // PR-INT-09: thin ports/DTOs sobem ao barrel; runtime Intelligence permanece interno.
  const publicBarrel = stripComments(read('knowledge_layer/index.ts'))
  assert.doesNotMatch(publicBarrel, /from\s+['"]\.\/intelligence/)
  assert.doesNotMatch(
    publicBarrel,
    /\b(createIntelligenceRuntime|KNOWLEDGE_INTELLIGENCE_RUNTIME|INTELLIGENCE_RUNTIME)\b/,
  )
  assert.match(publicBarrel, /\bIntelligenceServicePort\b/)
  assert.match(publicBarrel, /\bRecommendationServicePort\b/)
  assert.match(publicBarrel, /\bDerivedIntelligenceServicePort\b/)
  assert.match(publicBarrel, /\bKlInterpretationView\b/)
  assert.doesNotMatch(publicBarrel, /from\s+['"]\.\/search/)
  assert.doesNotMatch(
    publicBarrel,
    /\b(createSearchRuntime|SEARCH_RUNTIME)\b/,
  )

  // Boundary Intelligence permanece sem DDL embutido no pacote runtime
  for (const file of intFiles) {
    assert.doesNotMatch(
      read(file),
      /create\s+table\s+kl_intelligence/i,
      `Intelligence runtime sem DDL embutido: ${file}`,
    )
  }

  const migrationsDir = join(root, 'supabase/migrations')
  assert.equal(existsSync(migrationsDir), true)
  const migrations = readdirSync(migrationsDir)
  assert.ok(
    migrations.some((name) =>
      /knowledge_layer_intelligence_persistence/i.test(name),
    ),
    'PR-INT-02 materializa migration kl_intelligence (fora do pacote runtime)',
  )
  console.log(
    'ok — Foundation + Search preservados; Intelligence encapsulado; DDL só em migration',
  )

  console.log(
    'ok — kl-intelligence-boundary (AT-INT-00) — boundary Intelligence + PR-INT-11',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
