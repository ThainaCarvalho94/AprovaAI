/**
 * PR-KA-01 … PR-KA-06 — Acquisition Boundary (AT-KA-00).
 *
 * Valida isolamento do bounded context Acquisition, barrels, ports
 * desacoplados, factories composição-only, Publication Preparation wired
 * e preservação de Foundation / Search / Intelligence / Consumer Integration.
 *
 * Executar: npm run test:kl-acquisition-boundary
 * Suite completa: npm run test:kl
 */
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

import {
  ACQUISITION_INTAKE_CHANNELS,
  ACQUISITION_RUNTIME_META,
  createAcquisitionRuntime,
  KL_ACQUISITION_CONTRACTS,
  KL_ACQUISITION_FACTORIES,
  KL_ACQUISITION_INTERNAL,
  KL_ACQUISITION_SERVICES,
  KL_ACQUISITION_TYPES,
  KNOWLEDGE_ACQUISITION_RUNTIME,
} from '../acquisition'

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

const ACQ_DIRS = [
  'knowledge_layer/acquisition/ports',
  'knowledge_layer/acquisition/services',
  'knowledge_layer/acquisition/factories',
  'knowledge_layer/acquisition/internal',
  'knowledge_layer/acquisition/types',
] as const

const FORBIDDEN_ACQ_IMPORT =
  /from\s+['"](?:\.\.\/)+(?:core|processing|repositories|search|intelligence)(?:\/[^'"]*)?['"]|from\s+['"]@\/knowledge_layer\/(?:core|processing|repositories|search|intelligence)(?:\/[^'"]*)?['"]|from\s+['"]@\/(?:consumer_integration|learning_engine)(?:\/[^'"]*)?['"]|from\s+['"](?:\.\.\/)*(?:consumer_integration|learning_engine)(?:\/[^'"]*)?['"]|from\s+['"][^'"]*mentor(?:[_/-]ai)?[^'"]*['"]/i

const FORBIDDEN_RUNTIME_SYMBOLS =
  /\b(createSearchRuntime|createIntelligenceRuntime|createConsumerIntegrationRuntime|createLearningEngine|SEARCH_RUNTIME|KNOWLEDGE_INTELLIGENCE_RUNTIME|INTELLIGENCE_RUNTIME|CONSUMER_INTEGRATION_RUNTIME)\b/

const SQL_OR_DB =
  /from\s+['"]@\/lib\/supabase|createClient\(|\.from\(['"`]|(\b(select|insert|update|delete)\s+from\b)/i

const AGGREGATE_OR_REPO =
  /\b(KlVersionSnapshot|KlDocumentSnapshot|KlChunkSnapshot|KL_CORE_REPOSITORY|KL_PROCESSING_REPOSITORY|SourceRepository|DocumentRepository|VersionRepository|ChunkRepository|AssetRepository)\b/

/** I/O real de upload/OCR — flags metadata `ocr: false` / `upload: false` são permitidas. */
const UPLOAD_OR_OCR =
  /from\s+['"][^'"]*(multer|formidable|pdf-parse|tesseract|ocr)[^'"]*['"]|\b(multer|formidable|pdf-parse|tesseract)\b|\bFormData\b|\bcreateReadStream\b|\bfs\.readFile\b/i

const REQUEST = {
  intent: 'admit',
  channel: 'manual' as const,
  scope: { workspace_id: 'w', user_id: null, scope: null },
  source: {
    kind: 'personal' as const,
    label: null,
    external_ref: null,
  },
  format_hint: 'pdf',
}

async function run() {
  // ── Estrutura do bounded context ──────────────────────────────────────────
  assert.equal(
    existsSync(join(root, 'knowledge_layer/acquisition/index.ts')),
    true,
  )
  assert.equal(
    existsSync(join(root, 'knowledge_layer/acquisition/runtime-meta.ts')),
    true,
  )
  for (const dir of ACQ_DIRS) {
    assert.equal(
      existsSync(join(root, dir)),
      true,
      `diretório Acquisition ausente: ${dir}`,
    )
    assert.equal(
      existsSync(join(root, dir, 'index.ts')),
      true,
      `barrel ausente: ${dir}/index.ts`,
    )
  }
  console.log('ok — bounded context acquisition/** presente')

  // ── Metadata do runtime ───────────────────────────────────────────────────
  assert.equal(
    ACQUISITION_RUNTIME_META.status,
    'acquisition-runtime-complete',
  )
  assert.equal(ACQUISITION_RUNTIME_META.phase, 'PR-KA-09')
  assert.equal(ACQUISITION_RUNTIME_META.knowledgeServices, true)
  assert.equal(ACQUISITION_RUNTIME_META.publicApi, true)
  assert.equal(ACQUISITION_RUNTIME_META.wired, true)
  assert.equal(ACQUISITION_RUNTIME_META.acquisitionJob, true)
  assert.deepEqual(ACQUISITION_RUNTIME_META.channels, [
    'manual',
    'drag_drop',
    'batch',
    'connector',
  ])
  assert.deepEqual([...ACQUISITION_INTAKE_CHANNELS], [
    'manual',
    'drag_drop',
    'batch',
    'connector',
  ])
  assert.equal(ACQUISITION_RUNTIME_META.upload, false)
  assert.equal(ACQUISITION_RUNTIME_META.ocr, false)
  assert.equal(ACQUISITION_RUNTIME_META.validation, true)
  assert.equal(ACQUISITION_RUNTIME_META.normalization, true)
  assert.equal(ACQUISITION_RUNTIME_META.extraction, true)
  assert.equal(ACQUISITION_RUNTIME_META.publicationPreparation, true)
  assert.equal(ACQUISITION_RUNTIME_META.processing, false)
  assert.equal(ACQUISITION_RUNTIME_META.publication, false)
  assert.equal(ACQUISITION_RUNTIME_META.persistence, false)
  assert.equal(
    ACQUISITION_RUNTIME_META.foundation,
    'foundation-runtime-complete',
  )
  assert.equal(ACQUISITION_RUNTIME_META.search, 'search-runtime-complete')
  assert.equal(
    ACQUISITION_RUNTIME_META.intelligence,
    'intelligence-runtime-complete',
  )
  assert.equal(
    ACQUISITION_RUNTIME_META.consumerIntegration,
    'consumer-integration-complete',
  )
  assert.equal(ACQUISITION_RUNTIME_META.learningEngine, false)
  assert.equal(ACQUISITION_RUNTIME_META.mentorAi, false)
  assert.equal(
    KNOWLEDGE_ACQUISITION_RUNTIME.status,
    'acquisition-runtime-complete',
  )
  assert.equal(KNOWLEDGE_ACQUISITION_RUNTIME.phase, 'PR-KA-09')
  assert.equal(KNOWLEDGE_ACQUISITION_RUNTIME.wired, true)
  assert.equal(KNOWLEDGE_ACQUISITION_RUNTIME.pr, 'PR-KA-09')
  assert.equal(KL_ACQUISITION_SERVICES.wired, true)
  assert.equal(KL_ACQUISITION_SERVICES.acquisition, true)
  assert.equal(KL_ACQUISITION_SERVICES.source, true)
  assert.equal(KL_ACQUISITION_SERVICES.validation, true)
  assert.equal(KL_ACQUISITION_SERVICES.normalization, true)
  assert.equal(KL_ACQUISITION_SERVICES.extraction, true)
  assert.equal(KL_ACQUISITION_SERVICES.publicationPreparation, true)
  assert.equal(KL_ACQUISITION_SERVICES.phase, 'PR-KA-09')
  assert.equal(KL_ACQUISITION_FACTORIES.composesOnly, true)
  assert.equal(KL_ACQUISITION_FACTORIES.wired, true)
  assert.equal(KL_ACQUISITION_FACTORIES.phase, 'PR-KA-09')
  assert.equal(KL_ACQUISITION_FACTORIES.validation, true)
  assert.equal(KL_ACQUISITION_FACTORIES.normalization, true)
  assert.equal(KL_ACQUISITION_FACTORIES.extraction, true)
  assert.equal(KL_ACQUISITION_FACTORIES.publicationPreparation, true)
  assert.equal(KL_ACQUISITION_CONTRACTS.acquisitionJob, true)
  assert.equal(KL_ACQUISITION_CONTRACTS.channels, true)
  assert.equal(KL_ACQUISITION_CONTRACTS.validation, true)
  assert.equal(KL_ACQUISITION_CONTRACTS.validationPolicy, true)
  assert.equal(KL_ACQUISITION_CONTRACTS.normalization, true)
  assert.equal(KL_ACQUISITION_CONTRACTS.normalizationPolicy, true)
  assert.equal(KL_ACQUISITION_CONTRACTS.extraction, true)
  assert.equal(KL_ACQUISITION_CONTRACTS.extractionPolicy, true)
  assert.equal(KL_ACQUISITION_CONTRACTS.canonicalRead, true)
  assert.equal(KL_ACQUISITION_CONTRACTS.canonicalWrite, true)
  assert.equal(KL_ACQUISITION_CONTRACTS.publicationPreparation, true)
  assert.equal(KL_ACQUISITION_CONTRACTS.publicationEligibility, true)
  assert.equal(KL_ACQUISITION_CONTRACTS.exposesVectors, false)
  assert.equal(KL_ACQUISITION_CONTRACTS.exposesAggregates, false)
  assert.equal(KL_ACQUISITION_CONTRACTS.exposesDocument, false)
  assert.equal(KL_ACQUISITION_CONTRACTS.exposesVersion, false)
  assert.equal(KL_ACQUISITION_CONTRACTS.exposesChunk, false)
  assert.equal(KL_ACQUISITION_CONTRACTS.exposesRepositories, false)
  assert.equal(KL_ACQUISITION_CONTRACTS.exposesUpload, false)
  assert.equal(KL_ACQUISITION_CONTRACTS.exposesOcr, false)
  assert.equal(KL_ACQUISITION_CONTRACTS.exposesSearch, false)
  assert.equal(KL_ACQUISITION_CONTRACTS.exposesIntelligence, false)
  assert.equal(KL_ACQUISITION_TYPES.exposesAggregates, false)
  assert.equal(KL_ACQUISITION_INTERNAL.wired, true)
  assert.equal(KL_ACQUISITION_INTERNAL.inMemoryStores, true)
  assert.equal(KL_ACQUISITION_INTERNAL.validationPolicy, true)
  assert.equal(KL_ACQUISITION_INTERNAL.normalizationPolicy, true)
  assert.equal(KL_ACQUISITION_INTERNAL.extractionPolicy, true)
  assert.equal(KL_ACQUISITION_INTERNAL.publicationEligibility, true)
  assert.equal(KL_ACQUISITION_INTERNAL.canonicalStore, true)
  assert.equal(KL_ACQUISITION_INTERNAL.sql, false)
  assert.equal(KL_ACQUISITION_INTERNAL.upload, false)
  console.log('ok — metadata acquisition-runtime-complete (PR-KA-09)')

  // ── Barrel do módulo Acquisition ──────────────────────────────────────────
  const barrel = read('knowledge_layer/acquisition/index.ts')
  const barrelCode = stripComments(barrel)
  assert.match(barrel, /Applications NÃO importam|Boundary Freeze/i)
  assert.match(barrelCode, /KNOWLEDGE_ACQUISITION_RUNTIME/)
  assert.match(barrelCode, /createAcquisitionRuntime/)
  assert.match(barrelCode, /AcquisitionServicePort/)
  assert.match(barrelCode, /AcquisitionJobPort/)
  assert.match(barrelCode, /AcquisitionChannelPort/)
  assert.match(barrelCode, /SourceServicePort/)
  assert.match(barrelCode, /ValidationServicePort/)
  assert.match(barrelCode, /ValidationPolicyPort/)
  assert.match(barrelCode, /NormalizationServicePort/)
  assert.match(barrelCode, /NormalizationPolicyPort/)
  assert.match(barrelCode, /ExtractionServicePort/)
  assert.match(barrelCode, /ExtractionPolicyPort/)
  assert.match(barrelCode, /CanonicalReadPort/)
  assert.match(barrelCode, /CanonicalWritePort/)
  assert.match(barrelCode, /PublicationPreparationServicePort/)
  assert.doesNotMatch(barrel, /export\s+\*\s+from/)
  assert.doesNotMatch(barrelCode, AGGREGATE_OR_REPO)
  assert.doesNotMatch(
    barrelCode,
    /\b(KlDocumentView|KlVersionView|DocumentRepository|VersionRepository|ChunkRepository)\b/,
    'barrel Acquisition sem Aggregates/repos Foundation',
  )
  console.log('ok — barrel do módulo Acquisition organizado')

  // ── Isolamento: Acquisition ↛ core/search/intelligence/CI/LE/Mentor ───────
  const acqFiles = listTsFiles('knowledge_layer/acquisition').filter(
    (f) => f.endsWith('.ts') || f.endsWith('.tsx'),
  )
  assert.ok(acqFiles.length >= 10, 'esperado código runtime em acquisition/')
  for (const file of acqFiles) {
    const src = read(file)
    const code = stripComments(src)
    assert.doesNotMatch(
      src,
      FORBIDDEN_ACQ_IMPORT,
      `Acquisition isolado — import proibido em ${file}`,
    )
    assert.doesNotMatch(
      code,
      FORBIDDEN_RUNTIME_SYMBOLS,
      `Acquisition sem símbolos de runtime interno alheio: ${file}`,
    )
    assert.doesNotMatch(src, SQL_OR_DB, `Acquisition sem SQL/DB: ${file}`)
    assert.doesNotMatch(
      code,
      UPLOAD_OR_OCR,
      `Acquisition sem upload/OCR: ${file}`,
    )
    assert.doesNotMatch(
      src,
      /from\s+['"]@\/(?:app|modules|components|services\/knowledge)/,
      `Acquisition ↛ Product UI/Contest: ${file}`,
    )
    assert.doesNotMatch(
      src,
      /create\s+table\s+kl_/i,
      `Acquisition sem DDL: ${file}`,
    )
  }
  console.log(
    `ok — isolamento Acquisition (${acqFiles.length} arquivos; sem core/search/intelligence/CI/LE/Mentor/SQL/upload)`,
  )

  // ── Ports desacoplados ────────────────────────────────────────────────────
  const portFiles = listTsFiles('knowledge_layer/acquisition/ports')
  for (const file of portFiles) {
    const src = read(file)
    const code = stripComments(src)
    assert.doesNotMatch(
      src,
      /from\s+['"]\.\.\/(services|factories|internal|core|processing|repositories|search|intelligence)/,
      `Ports sem Services/Factories/Internal/Domain: ${file}`,
    )
    assert.doesNotMatch(
      code,
      AGGREGATE_OR_REPO,
      `Ports sem aggregates/repos: ${file}`,
    )
    assert.doesNotMatch(
      code,
      /\b(KlDocumentView|KlVersionView|KlChunkView|DocumentRepository|VersionRepository|ChunkRepository)\b/,
      `Ports sem Document/Version/Chunk: ${file}`,
    )
  }
  const expectedPorts = [
    'knowledge_layer/acquisition/ports/acquisition.port.ts',
    'knowledge_layer/acquisition/ports/acquisition-job.port.ts',
    'knowledge_layer/acquisition/ports/acquisition-channel.port.ts',
    'knowledge_layer/acquisition/ports/source.port.ts',
    'knowledge_layer/acquisition/ports/validation.port.ts',
    'knowledge_layer/acquisition/ports/validation-policy.port.ts',
    'knowledge_layer/acquisition/ports/normalization.port.ts',
    'knowledge_layer/acquisition/ports/normalization-policy.port.ts',
    'knowledge_layer/acquisition/ports/extraction.port.ts',
    'knowledge_layer/acquisition/ports/extraction-policy.port.ts',
    'knowledge_layer/acquisition/ports/canonical-read.port.ts',
    'knowledge_layer/acquisition/ports/canonical-write.port.ts',
    'knowledge_layer/acquisition/ports/publication-preparation.port.ts',
    'knowledge_layer/acquisition/ports/publication-eligibility.port.ts',
  ]
  for (const rel of expectedPorts) {
    assert.equal(existsSync(join(root, rel)), true, `port ausente: ${rel}`)
  }
  console.log('ok — ports Acquisition desacoplados')

  // ── Services: Acquisition…PublicationPreparation wired
  const runtime = createAcquisitionRuntime()
  assert.ok(runtime.acquisition, 'acquisition service composto')
  assert.ok(runtime.source, 'source service composto')
  assert.ok(runtime.validation, 'validation service composto')
  assert.ok(runtime.normalization, 'normalization service composto')
  assert.ok(runtime.extraction, 'extraction service composto')
  assert.ok(
    runtime.publicationPreparation,
    'publicationPreparation service composto',
  )
  assert.ok(runtime.channels, 'channels port composto')
  assert.ok(runtime.jobs, 'jobs port composto')
  assert.ok(runtime.canonicalRead, 'canonicalRead port composto')
  assert.ok(runtime.canonicalWrite, 'canonicalWrite port composto')

  const job = await runtime.acquisition.createJob(REQUEST)
  assert.equal(job.state, 'pending')
  assert.equal(job.metadata.processing, false)
  assert.equal(job.metadata.publication, false)
  assert.equal(job.metadata.validation, true)
  assert.equal(job.metadata.normalization, true)
  assert.equal(job.metadata.extraction, true)
  assert.equal(job.metadata.publicationPreparation, true)
  assert.equal(job.metadata.phase, 'PR-KA-06')
  assert.equal(job.metadata.status, 'publication-preparation-runtime')

  await runtime.acquisition.accept(job.job_id)
  await runtime.acquisition.markReadyForValidation(job.job_id)
  const validationResult = await runtime.validation.validate({
    job_id: job.job_id,
    file_ref: 'boundary-ref',
    checksum: 'boundary-checksum',
    size_bytes: 100,
  })
  assert.equal(validationResult.accepted, true)
  assert.equal(validationResult.metadata.wired, true)

  const normalizationResult = await runtime.normalization.normalize({
    job_id: job.job_id,
    filename: 'boundary.pdf',
    mime_hint: null,
    encoding_hint: null,
    language_hint: null,
  })
  assert.equal(normalizationResult.normalized, true)
  assert.equal(normalizationResult.next_state, 'ready_for_extraction')
  assert.equal(normalizationResult.metadata.wired, true)

  const extractionResult = await runtime.extraction.extract({
    job_id: job.job_id,
    title: 'Boundary Doc',
    document_type: 'pdf',
    content_ref: 'boundary-content',
    content_text: 'texto estrutural',
    filename: 'boundary.pdf',
    format: 'pdf',
  })
  assert.equal(extractionResult.extracted, true)
  assert.equal(
    extractionResult.next_state,
    'ready_for_publication_preparation',
  )
  assert.equal(extractionResult.metadata.wired, true)
  assert.equal(extractionResult.metadata.publication, false)
  assert.equal(extractionResult.metadata.search, false)
  assert.equal(extractionResult.metadata.intelligence, false)

  const preparationResult =
    await runtime.publicationPreparation.preparePublication({
      job_id: job.job_id,
      document_id: null,
      version_id: null,
    })
  assert.equal(preparationResult.prepared, true)
  assert.equal(preparationResult.eligible, true)
  assert.equal(preparationResult.next_state, 'ready_for_publication')
  assert.equal(preparationResult.metadata.wired, true)
  assert.equal(preparationResult.metadata.publication, false)
  assert.equal(preparationResult.metadata.search, false)
  assert.equal(preparationResult.metadata.intelligence, false)

  const pubPrepSrc = stripComments(
    read(
      'knowledge_layer/acquisition/services/publication-preparation.service.ts',
    ),
  )
  assert.doesNotMatch(
    pubPrepSrc,
    /notWired/,
    'PublicationPreparationService deve estar wired',
  )
  assert.match(pubPrepSrc, /preparePublication/)
  const validationServiceSrc = stripComments(
    read('knowledge_layer/acquisition/services/validation.service.ts'),
  )
  assert.doesNotMatch(
    validationServiceSrc,
    /notWired/,
    'ValidationService deve estar wired',
  )
  const normalizationServiceSrc = stripComments(
    read('knowledge_layer/acquisition/services/normalization.service.ts'),
  )
  assert.doesNotMatch(
    normalizationServiceSrc,
    /notWired/,
    'NormalizationService deve estar wired',
  )
  const extractionServiceSrc = stripComments(
    read('knowledge_layer/acquisition/services/extraction.service.ts'),
  )
  assert.doesNotMatch(
    extractionServiceSrc,
    /notWired/,
    'ExtractionService deve estar wired',
  )
  console.log(
    'ok — Acquisition/Source/Validation/Normalization/Extraction/PublicationPreparation wired',
  )

  // ── Factories sem lógica de negócio ───────────────────────────────────────
  const factorySrc = read(
    'knowledge_layer/acquisition/factories/create-acquisition-runtime.ts',
  )
  assert.match(factorySrc, /composição|compõe|composes/i)
  assert.match(factorySrc, /createAcquisitionRuntime/)
  assert.match(factorySrc, /from\s+['"]\.\.\/services/)
  assert.doesNotMatch(stripComments(factorySrc), SQL_OR_DB)
  assert.doesNotMatch(
    stripComments(factorySrc),
    /\b(createJob|accept|reject|markReadyForValidation|registerSource|validate|normalize|plan|prepare|upload|ocr|publish)\s*\(/,
  )
  const serviceFiles = listTsFiles('knowledge_layer/acquisition/services')
  for (const file of serviceFiles) {
    assert.doesNotMatch(
      read(file),
      /from\s+['"]\.\.\/factories/,
      `ciclo Services → Factories: ${file}`,
    )
  }
  console.log('ok — factories composição-only; sem ciclo')

  // ── Foundation + Search + Intelligence + CI preservados ───────────────────
  const foundationMeta = read('knowledge_layer/services/runtime-meta.ts')
  assert.match(foundationMeta, /foundation-runtime-complete/)
  assert.doesNotMatch(
    foundationMeta,
    /acquisition-runtime|validation-runtime|normalization-runtime|extraction-runtime|publication-preparation-runtime/,
  )

  const searchMeta = read('knowledge_layer/search/runtime-meta.ts')
  assert.match(searchMeta, /search-runtime-complete/)
  assert.doesNotMatch(
    searchMeta,
    /acquisition-runtime|validation-runtime|normalization-runtime|extraction-runtime|publication-preparation-runtime/,
  )

  const intelligenceMeta = read('knowledge_layer/intelligence/runtime-meta.ts')
  assert.match(intelligenceMeta, /intelligence-runtime-complete/)
  assert.doesNotMatch(
    intelligenceMeta,
    /acquisition-runtime|validation-runtime|normalization-runtime|extraction-runtime|publication-preparation-runtime/,
  )

  const ciMeta = read('consumer_integration/runtime-meta.ts')
  assert.match(ciMeta, /consumer-integration-complete/)
  assert.doesNotMatch(
    ciMeta,
    /acquisition-runtime|validation-runtime|normalization-runtime|extraction-runtime|publication-preparation-runtime/,
  )

  const publicBarrel = stripComments(read('knowledge_layer/index.ts'))
  assert.doesNotMatch(publicBarrel, /from\s+['"]\.\/acquisition/)
  assert.doesNotMatch(
    publicBarrel,
    /\b(createAcquisitionRuntime|KNOWLEDGE_ACQUISITION_RUNTIME|ACQUISITION_RUNTIME)\b/,
  )
  assert.doesNotMatch(
    publicBarrel,
    /\b(createIntelligenceRuntime|createSearchRuntime|createConsumerIntegrationRuntime|createLearningEngine)\b/,
  )

  const eslint = read('eslint.config.mjs')
  assert.match(
    eslint,
    /['"]acquisition['"]/,
    'ESLint klInternalSegments deve incluir acquisition',
  )

  console.log(
    'ok — Foundation + Search + Intelligence + Consumer Integration + KS barrel preservados',
  )

  console.log(
    'ok — kl-acquisition-boundary (AT-KA-00) — boundary Acquisition Runtime + PR-KA-06',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
