/**
 * PR-DOC-02…05 — Upload Service Boundary (AT-DOC-00).
 *
 * Valida: boundary fora do KL · dependency direction · ausência de I/O de
 * bytes / cliente supabase.storage · somente portas públicas ·
 * metadata document-ingestion-runtime-complete (PR-DOC-06).
 *
 * Executar: npm run test:doc-upload-boundary
 * Suite: npm run test:doc · npm run test:all
 */
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

import { createKnowledgeServices } from '@/knowledge_layer'

import {
  UPLOAD_CONTRACTS,
  UPLOAD_FACTORIES,
  UPLOAD_INTERNAL,
  UPLOAD_SERVICE,
  UPLOAD_SERVICE_META,
  UPLOAD_SERVICES,
  UPLOAD_STATE_ORDER,
  UPLOAD_TYPES,
  UploadError,
  createSupabaseStorageAdapter,
  createUploadService,
  isCanonicalFileRef,
} from '../index'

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
        name === 'coverage' ||
        name === 'tests'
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

const UPLOAD_DIRS = [
  'application/upload/ports',
  'application/upload/services',
  'application/upload/factories',
  'application/upload/internal',
  'application/upload/types',
] as const

const FORBIDDEN_UPLOAD_IMPORT =
  /from\s+['"](?:@\/)?knowledge_layer\/(?:core|processing|repositories|search|intelligence|acquisition|product_publication|product_flow|services|ports|factories|internal|integration)(?:\/[^'"]*)?['"]|from\s+['"]@\/(?:consumer_integration|learning_engine)(?:\/[^'"]*)?['"]|from\s+['"](?:\.\.\/)*(?:consumer_integration|learning_engine)(?:\/[^'"]*)?['"]|from\s+['"][^'"]*mentor(?:[_/-]ai)?[^'"]*['"]/i

const FORBIDDEN_RUNTIME_SYMBOLS =
  /\b(createSearchRuntime|createIntelligenceRuntime|createConsumerIntegrationRuntime|createLearningEngine|createAcquisitionRuntime|createProductPublicationRuntime|createProductFlow|SEARCH_RUNTIME|KNOWLEDGE_INTELLIGENCE_RUNTIME|INTELLIGENCE_RUNTIME|CONSUMER_INTEGRATION_RUNTIME|KNOWLEDGE_ACQUISITION_RUNTIME|ACQUISITION_RUNTIME|PRODUCT_PUBLICATION_RUNTIME|PRODUCT_FLOW)\b/

const SQL_OR_DB =
  /from\s+['"]@\/lib\/supabase|createClient\(|\.from\(['"`]|(\b(select|insert|update|delete)\s+from\b)/i

const STORAGE_REAL =
  /\b(supabase\.storage|createBucket|storage\.from\(|getPublicUrl|createSignedUrl)\b/i

const UPLOAD_OR_OCR =
  /from\s+['"][^'"]*(multer|formidable|pdf-parse|tesseract|ocr)[^'"]*['"]|\b(multer|formidable|pdf-parse|tesseract)\b|\bFormData\b|\bcreateReadStream\b|\bfs\.readFile\b/i

const AGGREGATE_OR_REPO =
  /\b(KlVersionSnapshot|KlDocumentSnapshot|KlChunkSnapshot|KL_CORE_REPOSITORY|SourceRepository|DocumentRepository|VersionRepository|ChunkRepository|AssetRepository)\b/

const REQUEST = {
  intent: 'upload-document',
  scope: { workspace_id: 'w', user_id: 'u', owner_id: 'o' },
  filename: 'edital.pdf',
  content_type: 'application/pdf',
  size_bytes: 1024,
  checksum: null,
  correlation_ref: null,
}

async function run() {
  // -- Estrutura -------------------------------------------------------------
  assert.equal(existsSync(join(root, 'application/upload/index.ts')), true)
  assert.equal(
    existsSync(join(root, 'application/upload/runtime-meta.ts')),
    true,
  )
  for (const dir of UPLOAD_DIRS) {
    assert.equal(
      existsSync(join(root, dir)),
      true,
      `diretório Upload ausente: ${dir}`,
    )
    assert.equal(
      existsSync(join(root, dir, 'index.ts')),
      true,
      `barrel ausente: ${dir}/index.ts`,
    )
  }
  console.log('ok — boundary application/upload/** presente')

  // -- Fora do Knowledge Layer ----------------------------------------------
  assert.equal(
    existsSync(join(root, 'knowledge_layer/upload')),
    false,
    'não deve existir knowledge_layer/upload',
  )
  const klIndex = read('knowledge_layer/index.ts')
  assert.equal(
    /application\/upload|createUploadService|UPLOAD_SERVICE/.test(klIndex),
    false,
    'barrel @/knowledge_layer não deve exportar Upload Service',
  )
  console.log('ok — Upload Service fora do Knowledge Layer')

  // -- Metadata --------------------------------------------------------------
  assert.equal(
    UPLOAD_SERVICE_META.status,
    'document-ingestion-runtime-complete',
  )
  assert.equal(UPLOAD_SERVICE_META.phase, 'PR-DOC-06')
  assert.equal(UPLOAD_SERVICE_META.module, 'application/upload')
  assert.equal(UPLOAD_SERVICE_META.layer, 'application')
  assert.equal(UPLOAD_SERVICE_META.storage, true)
  assert.equal(UPLOAD_SERVICE_META.upload, true)
  assert.equal(UPLOAD_SERVICE_META.fileReference, true)
  assert.equal(UPLOAD_SERVICE_META.knowledgeServices, true)
  assert.equal(UPLOAD_SERVICE_META.handoff, true)
  assert.equal(UPLOAD_SERVICE_META.correlation, true)
  assert.equal(UPLOAD_SERVICE_META.wired, true)
  assert.equal(UPLOAD_SERVICE_META.buckets, true)
  assert.equal(UPLOAD_SERVICE_META.bytesTransfer, false)
  assert.equal(UPLOAD_SERVICE_META.ui, false)
  assert.equal(UPLOAD_SERVICE_META.ocr, false)
  assert.equal(
    UPLOAD_SERVICE_META.foundation,
    'foundation-runtime-complete',
  )
  assert.equal(UPLOAD_SERVICE_META.search, 'search-runtime-complete')
  assert.equal(
    UPLOAD_SERVICE_META.intelligence,
    'intelligence-runtime-complete',
  )
  assert.equal(
    UPLOAD_SERVICE_META.consumerIntegration,
    'consumer-integration-complete',
  )
  assert.equal(
    UPLOAD_SERVICE_META.acquisition,
    'acquisition-runtime-complete',
  )
  assert.equal(
    UPLOAD_SERVICE_META.productPublication,
    'product-publication-runtime-complete',
  )
  assert.equal(UPLOAD_SERVICE_META.productFlow, 'product-flow-complete')
  assert.equal(
    UPLOAD_SERVICE.status,
    'document-ingestion-runtime-complete',
  )
  assert.equal(UPLOAD_SERVICE.pr, 'PR-DOC-06')
  assert.equal(UPLOAD_SERVICE.sprint, 3)
  assert.equal(UPLOAD_SERVICES.wired, true)
  assert.equal(UPLOAD_SERVICES.upload, true)
  assert.equal(UPLOAD_SERVICES.storage, true)
  assert.equal(UPLOAD_SERVICES.fileReference, true)
  assert.equal(UPLOAD_SERVICES.handoff, true)
  assert.equal(UPLOAD_SERVICES.bytesTransfer, false)
  assert.equal(UPLOAD_FACTORIES.composesOnly, true)
  assert.equal(UPLOAD_FACTORIES.wired, true)
  assert.equal(UPLOAD_FACTORIES.upload, true)
  assert.equal(UPLOAD_FACTORIES.handoff, true)
  assert.equal(UPLOAD_FACTORIES.noKlInternals, true)
  assert.equal(UPLOAD_CONTRACTS.publicPortsOnly, true)
  assert.equal(UPLOAD_CONTRACTS.exposesBytes, false)
  assert.equal(UPLOAD_CONTRACTS.fileReference, true)
  assert.equal(UPLOAD_CONTRACTS.handoff, true)
  assert.equal(UPLOAD_CONTRACTS.exposesKlInternals, false)
  assert.equal(UPLOAD_TYPES.contractsOnly, true)
  assert.equal(UPLOAD_TYPES.exposesAggregates, false)
  assert.equal(UPLOAD_TYPES.fileReference, true)
  assert.equal(UPLOAD_TYPES.handoff, true)
  assert.equal(UPLOAD_INTERNAL.supabaseStorageAdapter, true)
  assert.equal(UPLOAD_INTERNAL.knowledgeUploadAdapter, true)
  assert.equal(UPLOAD_INTERNAL.buckets, true)
  assert.equal(UPLOAD_INTERNAL.sql, false)
  assert.equal(UPLOAD_INTERNAL.bytesTransfer, false)
  assert.equal(UPLOAD_INTERNAL.wired, true)
  assert.ok(UPLOAD_STATE_ORDER.includes('selected'))
  assert.ok(UPLOAD_STATE_ORDER.includes('registered'))
  assert.ok(UPLOAD_STATE_ORDER.includes('duplicate'))
  console.log(
    'ok — metadata document-ingestion-runtime-complete (PR-DOC-06)',
  )

  // -- Factory + lifecycle + handoff KS wired --------------------------------
  const knowledgeServices = createKnowledgeServices()
  const storageAdapter = createSupabaseStorageAdapter()
  const composition = createUploadService({
    storageAdapter,
    knowledgeServices,
  })

  assert.equal(typeof composition.upload.getMetadata, 'function')
  assert.equal(typeof composition.upload.getStatus, 'function')
  assert.equal(typeof composition.upload.registerUpload, 'function')
  assert.equal(typeof composition.upload.completeUpload, 'function')
  assert.equal(typeof composition.upload.emitFileReference, 'function')
  assert.equal(typeof composition.upload.handoffToKnowledge, 'function')
  assert.equal(typeof composition.upload.resolveKnowledgeJob, 'function')
  assert.equal(typeof composition.upload.resolveCorrelation, 'function')
  assert.equal(typeof composition.upload.retryHandoff, 'function')
  assert.equal(typeof composition.upload.resolveUpload, 'function')
  assert.equal(typeof composition.upload.cancelUpload, 'function')
  assert.equal(typeof composition.upload.listUploads, 'function')
  assert.equal(typeof composition.validation.validateRequest, 'function')
  assert.equal(typeof composition.correlation.getCorrelation, 'function')
  assert.equal(typeof composition.correlation.resolveCorrelation, 'function')
  assert.equal(typeof composition.knowledgeUpload.handoff, 'function')
  assert.equal(typeof composition.knowledgeUpload.handoffToKnowledge, 'function')
  assert.equal(typeof composition.storageAdapter.resolveBucket, 'function')
  assert.equal(typeof composition.storageAdapter.putObject, 'function')

  const meta = composition.upload.getMetadata()
  assert.equal(meta.status, 'document-ingestion-runtime-complete')
  assert.equal(meta.storage, true)
  assert.equal(meta.upload, true)
  assert.equal(meta.fileReference, true)
  assert.equal(meta.knowledgeServices, true)
  assert.equal(meta.handoff, true)
  assert.equal(meta.bytesTransfer, false)

  const status = composition.upload.getStatus()
  assert.equal(status.wired, true)
  assert.equal(status.handoff, true)
  assert.equal(status.storage, true)
  assert.equal(status.upload, true)
  assert.equal(status.fileReference, true)

  const valid = composition.validation.validateRequest(REQUEST)
  assert.equal(valid.valid, true)

  const invalid = composition.validation.validateRequest({
    ...REQUEST,
    filename: '',
  })
  assert.equal(invalid.valid, false)

  const selected = await composition.upload.select(REQUEST)
  assert.equal(selected.state, 'selected')
  assert.equal(selected.file_ref, null)

  const uploaded = await composition.upload.upload(selected.upload_id)
  assert.equal(uploaded.state, 'uploaded')
  assert.equal(uploaded.file_ref, null)

  const registered = await composition.upload.register(selected.upload_id)
  assert.equal(registered.state, 'registered')
  assert.equal(isCanonicalFileRef(registered.file_ref), true)

  const handoff = await composition.upload.handoffToKnowledge(
    selected.upload_id,
  )
  assert.equal(handoff.accepted, true)
  assert.equal(handoff.file_ref, registered.file_ref)
  assert.ok(handoff.import_id.length > 0)
  assert.ok(handoff.acquisition_job_id.length > 0)

  const corr = await composition.upload.resolveCorrelation(selected.upload_id)
  assert.equal(corr.import_id, handoff.import_id)
  assert.equal(corr.acquisition_job_id, handoff.acquisition_job_id)
  assert.ok(corr.history.length >= 1)

  const put = await storageAdapter.putObject({
    upload_id: 'u1',
    path_hint: null,
    content_type: 'application/pdf',
    size_bytes: 1,
    checksum: null,
  })
  assert.equal(put.stored, false)

  await assert.rejects(
    () => storageAdapter.resolveObject('object://u1'),
    (err: unknown) =>
      err instanceof UploadError && err.code === 'NOT_WIRED',
  )

  assert.deepEqual(storageAdapter.getAdapterStatus(), {
    storage: true,
    buckets: true,
    wired: false,
    upload: true,
    bytesTransfer: false,
    phase: 'PR-DOC-04',
  })
  console.log('ok — factory + lifecycle + handoff KS wired')

  // -- Dependency direction / imports proibidos ------------------------------
  const files = listTsFiles('application/upload')
  assert.ok(files.length > 0, 'arquivos TS do Upload Service ausentes')

  for (const file of files) {
    const src = stripComments(read(file))
    assert.equal(
      FORBIDDEN_UPLOAD_IMPORT.test(src),
      false,
      `import proibido em ${file}`,
    )
    assert.equal(
      FORBIDDEN_RUNTIME_SYMBOLS.test(src),
      false,
      `símbolo de runtime proibido em ${file}`,
    )
    assert.equal(SQL_OR_DB.test(src), false, `SQL/DB em ${file}`)
    assert.equal(STORAGE_REAL.test(src), false, `cliente Storage em ${file}`)
    assert.equal(UPLOAD_OR_OCR.test(src), false, `upload/OCR lib em ${file}`)
    assert.equal(
      AGGREGATE_OR_REPO.test(src),
      false,
      `aggregate/repo KL em ${file}`,
    )
  }

  const factorySrc = stripComments(
    read('application/upload/factories/create-upload-service.ts'),
  )
  assert.ok(
    /from\s+['"]@\/knowledge_layer['"]/.test(factorySrc),
    'factory deve depender de @/knowledge_layer (porta pública)',
  )
  console.log('ok — dependency direction · portas públicas apenas')

  // -- Docs ------------------------------------------------------------------
  assert.equal(
    existsSync(
      join(
        root,
        'implementation/document_ingestion/PR_DOC_02_UPLOAD_SERVICE_BOUNDARY.md',
      ),
    ),
    true,
  )
  assert.equal(
    existsSync(
      join(
        root,
        'implementation/document_ingestion/PR_DOC_03_STORAGE_PROVISIONING.md',
      ),
    ),
    true,
  )
  assert.equal(
    existsSync(
      join(
        root,
        'implementation/document_ingestion/PR_DOC_04_UPLOAD_LIFECYCLE.md',
      ),
    ),
    true,
  )
  assert.equal(
    existsSync(
      join(
        root,
        'implementation/document_ingestion/PR_DOC_05_KNOWLEDGE_HANDOFF.md',
      ),
    ),
    true,
  )
  assert.equal(
    existsSync(
      join(
        root,
        'implementation/document_ingestion/PR_DOC_06_FINAL_CLEANUP.md',
      ),
    ),
    true,
  )
  assert.equal(
    existsSync(
      join(root, 'implementation/document_ingestion/SPRINT_DOC_ACCEPTANCE.md'),
    ),
    true,
  )
  assert.equal(
    existsSync(
      join(
        root,
        'implementation/document_ingestion/SPRINT_DOC_CONFORMITY_MATRIX.md',
      ),
    ),
    true,
  )

  const epic = read(
    'implementation/document_ingestion/DOCUMENT_INGESTION_EPIC_PLAN.md',
  )
  assert.ok(
    /PR-DOC-06/.test(epic) &&
      /document-ingestion-runtime-complete/.test(epic),
    'Epic Plan deve refletir PR-DOC-06 / document-ingestion-runtime-complete',
  )
  console.log('ok — docs PR-DOC-02…06 / Acceptance / Conformity presentes')

  // -- Preservação: Upload não vive no KL ------------------------------------
  const frozenMetas = [
    'knowledge_layer/runtime-meta.ts',
    'knowledge_layer/search/runtime-meta.ts',
    'knowledge_layer/intelligence/runtime-meta.ts',
    'knowledge_layer/acquisition/runtime-meta.ts',
    'knowledge_layer/product_publication/runtime-meta.ts',
    'knowledge_layer/product_flow/runtime-meta.ts',
  ]
  for (const rel of frozenMetas) {
    if (!existsSync(join(root, rel))) continue
    const src = read(rel)
    assert.equal(
      /upload-service-boundary|storage-provisioned|upload-lifecycle-runtime|knowledge-handoff-runtime|document-ingestion-runtime-complete|application\/upload/.test(
        src,
      ),
      false,
      `runtime congelado não deve referenciar Upload Service: ${rel}`,
    )
  }
  console.log('ok — runtimes congelados sem acoplamento ao Upload Service')

  console.log(
    'ok — at-doc-00-upload-boundary (AT-DOC-00) — boundary Upload Service + PR-DOC-06',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
