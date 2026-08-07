/**
 * PR-DOC-06 — Architecture Tests & Final Cleanup.
 * AT-DOC-04 — Document Ingestion Architecture.
 *
 * Consolida invariantes do épico DOC-01 sem alterar comportamento:
 * - Boundary
 * - Dependency Direction
 * - Upload Service isolation
 * - Storage isolation
 * - file_ref contract
 * - Knowledge Services handoff
 * - Correlation
 * - Runtime Metadata `document-ingestion-runtime-complete`
 * - Registry AT-DOC-00…05
 * - Documentation Sync
 *
 * Executar: npm run test:doc-architecture
 * Suite: npm run test:doc · npm run test:all
 */
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

import { createKnowledgeServices } from '@/knowledge_layer'

import {
  FILE_REF_PATTERN,
  FILE_REF_PREFIX,
  UPLOAD_CONTRACTS,
  UPLOAD_FACTORIES,
  UPLOAD_INTERNAL,
  UPLOAD_SERVICE,
  UPLOAD_SERVICE_META,
  UPLOAD_SERVICES,
  UPLOAD_TYPES,
  USER_UPLOADS_BUCKET,
  createSupabaseStorageAdapter,
  createUploadService,
  emitCanonicalFileRef,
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
      if (/\.(ts|tsx|js|jsx|mjs|cjs)$/.test(name)) {
        out.push(relative(root, full).replace(/\\/g, '/'))
      }
    }
  }

  walk(abs)
  return out
}

const FORBIDDEN_UPLOAD_IMPORT =
  /from\s+['"](?:@\/)?knowledge_layer\/(?:core|processing|repositories|search|intelligence|acquisition|product_publication|product_flow|services|ports|factories|internal|integration)(?:\/[^'"]*)?['"]|from\s+['"]@\/(?:consumer_integration|learning_engine)(?:\/[^'"]*)?['"]|from\s+['"](?:\.\.\/)*(?:consumer_integration|learning_engine)(?:\/[^'"]*)?['"]|from\s+['"][^'"]*mentor(?:[_/-]ai)?[^'"]*['"]/i

const FORBIDDEN_RUNTIME_SYMBOLS =
  /\b(createSearchRuntime|createIntelligenceRuntime|createConsumerIntegrationRuntime|createLearningEngine|createAcquisitionRuntime|createProductPublicationRuntime|createProductFlow|SEARCH_RUNTIME|KNOWLEDGE_INTELLIGENCE_RUNTIME|INTELLIGENCE_RUNTIME|CONSUMER_INTEGRATION_RUNTIME|KNOWLEDGE_ACQUISITION_RUNTIME|ACQUISITION_RUNTIME|PRODUCT_PUBLICATION_RUNTIME|PRODUCT_FLOW)\b/

const STORAGE_REAL =
  /\b(supabase\.storage|createBucket|storage\.from\(|getPublicUrl|createSignedUrl)\b/i

const AT_DOC_REGISTRY = [
  {
    id: 'AT-DOC-00',
    script: 'test:doc-upload-boundary',
    file: 'application/upload/tests/at-doc-00-upload-boundary.test.ts',
    covers: 'Boundary',
  },
  {
    id: 'AT-DOC-01',
    script: 'test:doc-storage-provisioning',
    file: 'application/upload/tests/at-doc-01-storage-provisioning.test.ts',
    covers: 'Storage Provisioning',
  },
  {
    id: 'AT-DOC-02',
    script: 'test:doc-upload-lifecycle',
    file: 'application/upload/tests/at-doc-02-upload-lifecycle.test.ts',
    covers: 'Upload Lifecycle',
  },
  {
    id: 'AT-DOC-03',
    script: 'test:doc-knowledge-handoff',
    file: 'application/upload/tests/at-doc-03-knowledge-handoff.test.ts',
    covers: 'Knowledge Handoff',
  },
  {
    id: 'AT-DOC-04',
    script: 'test:doc-architecture',
    file: 'application/upload/tests/at-doc-04-document-ingestion-architecture.test.ts',
    covers: 'Architecture / Registry / Docs Sync',
  },
  {
    id: 'AT-DOC-05',
    script: 'test:doc-docs',
    file: 'application/upload/tests/at-doc-05-docs-sync.test.ts',
    covers: 'Docs Sync / Runtime Complete',
  },
] as const

async function run() {
  // ═══════════════════════════════════════════════════════════════════════════
  // Runtime Metadata (PR-DOC-06)
  // ═══════════════════════════════════════════════════════════════════════════
  assert.equal(UPLOAD_SERVICE_META.phase, 'PR-DOC-06')
  assert.equal(
    UPLOAD_SERVICE_META.status,
    'document-ingestion-runtime-complete',
  )
  assert.equal(UPLOAD_SERVICE.pr, 'PR-DOC-06')
  assert.equal(UPLOAD_SERVICE.sprint, 3)
  assert.equal(UPLOAD_SERVICE.status, 'document-ingestion-runtime-complete')
  assert.equal(UPLOAD_SERVICE_META.module, 'application/upload')
  assert.equal(UPLOAD_SERVICE_META.layer, 'application')
  assert.equal(UPLOAD_SERVICE_META.storage, true)
  assert.equal(UPLOAD_SERVICE_META.upload, true)
  assert.equal(UPLOAD_SERVICE_META.fileReference, true)
  assert.equal(UPLOAD_SERVICE_META.knowledgeServices, true)
  assert.equal(UPLOAD_SERVICE_META.handoff, true)
  assert.equal(UPLOAD_SERVICE_META.correlation, true)
  assert.equal(UPLOAD_SERVICE_META.wired, true)
  assert.equal(UPLOAD_SERVICE_META.bytesTransfer, false)
  assert.equal(UPLOAD_SERVICE_META.ocr, false)
  assert.equal(UPLOAD_SERVICE_META.ui, false)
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

  assert.equal(UPLOAD_SERVICES.phase, 'PR-DOC-06')
  assert.equal(
    UPLOAD_SERVICES.status,
    'document-ingestion-runtime-complete',
  )
  assert.equal(UPLOAD_FACTORIES.phase, 'PR-DOC-06')
  assert.equal(UPLOAD_FACTORIES.composesOnly, true)
  assert.equal(UPLOAD_CONTRACTS.phase, 'PR-DOC-06')
  assert.equal(UPLOAD_TYPES.phase, 'PR-DOC-06')
  assert.equal(UPLOAD_INTERNAL.phase, 'PR-DOC-06')
  console.log(
    'ok — AT-DOC-04: identidade PR-DOC-06 / document-ingestion-runtime-complete',
  )

  // ═══════════════════════════════════════════════════════════════════════════
  // Boundary · Upload Service isolation
  // ═══════════════════════════════════════════════════════════════════════════
  assert.equal(existsSync(join(root, 'application/upload/index.ts')), true)
  assert.equal(
    existsSync(join(root, 'application/upload/runtime-meta.ts')),
    true,
  )
  assert.equal(
    existsSync(join(root, 'knowledge_layer/upload')),
    false,
    'Upload Service não pode viver sob knowledge_layer/',
  )

  const publicBarrel = stripComments(read('knowledge_layer/index.ts'))
  assert.doesNotMatch(publicBarrel, /from\s+['"][^'"]*application\/upload/)
  assert.doesNotMatch(
    publicBarrel,
    /\b(createUploadService|UPLOAD_SERVICE|UPLOAD_SERVICE_META)\b/,
  )
  assert.match(publicBarrel, /createKnowledgeServices/)
  console.log('ok — AT-DOC-04: Boundary · Upload Service isolation')

  // ═══════════════════════════════════════════════════════════════════════════
  // Dependency Direction
  // ═══════════════════════════════════════════════════════════════════════════
  const uploadTs = listTsFiles('application/upload').filter(
    (f) => !f.includes('/tests/'),
  )
  assert.ok(uploadTs.length > 0)
  for (const file of uploadTs) {
    const src = stripComments(read(file))
    assert.equal(
      FORBIDDEN_UPLOAD_IMPORT.test(src),
      false,
      `AT-DOC-04: import proibido em ${file}`,
    )
    assert.equal(
      FORBIDDEN_RUNTIME_SYMBOLS.test(src),
      false,
      `AT-DOC-04: símbolo runtime proibido em ${file}`,
    )
    assert.equal(
      STORAGE_REAL.test(src),
      false,
      `AT-DOC-04: cliente Storage real em ${file}`,
    )
  }

  const factorySrc = stripComments(
    read('application/upload/factories/create-upload-service.ts'),
  )
  assert.ok(
    /from\s+['"]@\/knowledge_layer['"]/.test(factorySrc),
    'factory deve depender de @/knowledge_layer',
  )
  assert.doesNotMatch(
    factorySrc,
    /\b(createAcquisitionRuntime|createProductPublicationRuntime)\b/,
  )
  console.log('ok — AT-DOC-04: Dependency Direction')

  // ═══════════════════════════════════════════════════════════════════════════
  // Storage isolation
  // ═══════════════════════════════════════════════════════════════════════════
  assert.equal(USER_UPLOADS_BUCKET, 'user-uploads')
  const migration = 'supabase/migrations/20260807150000_user_uploads_storage.sql'
  assert.equal(existsSync(join(root, migration)), true)

  const klTs = listTsFiles('knowledge_layer')
  for (const file of klTs) {
    const src = stripComments(read(file))
    assert.equal(
      STORAGE_REAL.test(src),
      false,
      `AT-DOC-04: KL não pode usar Storage: ${file}`,
    )
  }

  const adapter = createSupabaseStorageAdapter()
  const put = await adapter.putObject({
    upload_id: 'arch-u1',
    path_hint: null,
    content_type: 'application/pdf',
    size_bytes: 1,
    checksum: null,
  })
  assert.equal(put.stored, false)
  assert.equal(adapter.getAdapterStatus().bytesTransfer, false)
  console.log('ok — AT-DOC-04: Storage isolation')

  // ═══════════════════════════════════════════════════════════════════════════
  // file_ref contract
  // ═══════════════════════════════════════════════════════════════════════════
  const sample = emitCanonicalFileRef({
    owner_id: 'owner-1',
    yyyy: '2026',
    mm: '08',
    upload_id: 'up-arch-1',
  })
  assert.equal(isCanonicalFileRef(sample), true)
  assert.ok(sample.startsWith(FILE_REF_PREFIX))
  assert.ok(FILE_REF_PATTERN.test(sample))
  assert.equal(sample.includes('http'), false)
  assert.equal(sample.includes('token'), false)
  assert.equal(sample.includes('signed'), false)
  console.log('ok — AT-DOC-04: file_ref contract')

  // ═══════════════════════════════════════════════════════════════════════════
  // Knowledge Services handoff + Correlation
  // ═══════════════════════════════════════════════════════════════════════════
  const kl = createKnowledgeServices()
  const composition = createUploadService({
    storageAdapter: adapter,
    knowledgeServices: kl,
  })

  const request = {
    intent: 'upload-document',
    scope: { workspace_id: 'w', user_id: 'u', owner_id: 'o' },
    filename: 'edital.pdf',
    content_type: 'application/pdf',
    size_bytes: 1024,
    checksum: null,
    correlation_ref: null,
  }

  const selected = await composition.upload.select(request)
  const uploaded = await composition.upload.upload(selected.upload_id)
  assert.equal(uploaded.state, 'uploaded')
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
  assert.equal(corr.upload_id, selected.upload_id)
  assert.equal(corr.file_ref, registered.file_ref)
  assert.equal(corr.import_id, handoff.import_id)
  assert.equal(corr.acquisition_job_id, handoff.acquisition_job_id)
  assert.ok(corr.history.length >= 1)

  const adapterSrc = stripComments(
    read('application/upload/internal/knowledge-upload.adapter.ts'),
  )
  assert.match(adapterSrc, /createImport/)
  assert.match(adapterSrc, /registerSource/)
  assert.match(adapterSrc, /createJob/)
  assert.doesNotMatch(adapterSrc, /\bcreateAcquisitionRuntime\b/)
  assert.doesNotMatch(adapterSrc, /\bcreateProductPublicationRuntime\b/)
  console.log('ok — AT-DOC-04: Knowledge Services handoff · Correlation')

  // ═══════════════════════════════════════════════════════════════════════════
  // Permanentes preservados
  // ═══════════════════════════════════════════════════════════════════════════
  const frozenMetas = [
    'knowledge_layer/runtime-meta.ts',
    'knowledge_layer/services/runtime-meta.ts',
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
      /document-ingestion-runtime-complete|knowledge-handoff-runtime|upload-lifecycle-runtime|application\/upload/.test(
        src,
      ),
      false,
      `runtime congelado não deve referenciar Upload Service: ${rel}`,
    )
  }
  assert.match(
    read('knowledge_layer/services/runtime-meta.ts'),
    /foundation-runtime-complete/,
  )
  assert.match(
    read('knowledge_layer/search/runtime-meta.ts'),
    /search-runtime-complete/,
  )
  assert.match(
    read('knowledge_layer/intelligence/runtime-meta.ts'),
    /intelligence-runtime-complete/,
  )
  assert.match(
    read('knowledge_layer/acquisition/runtime-meta.ts'),
    /acquisition-runtime-complete/,
  )
  assert.match(
    read('knowledge_layer/product_publication/runtime-meta.ts'),
    /product-publication-runtime-complete/,
  )
  assert.match(
    read('knowledge_layer/product_flow/runtime-meta.ts'),
    /product-flow-complete/,
  )
  console.log('ok — AT-DOC-04: permanentes intocados')

  // ═══════════════════════════════════════════════════════════════════════════
  // Registry AT-DOC-00…05 + scripts
  // ═══════════════════════════════════════════════════════════════════════════
  const packageJson = read('package.json')
  const docSuite = read('application/upload/tests/doc-suite.ts')
  const allSuite = read('application/upload/tests/test-all-suite.ts')

  assert.match(packageJson, /"test:doc-architecture"/)
  assert.match(packageJson, /"test:doc-docs"/)
  assert.match(packageJson, /"test:doc"/)
  assert.match(packageJson, /"test:all"/)
  assert.match(docSuite, /AT-DOC-04/)
  assert.match(docSuite, /AT-DOC-05/)
  assert.match(allSuite, /test:doc/)

  for (const at of AT_DOC_REGISTRY) {
    assert.equal(
      existsSync(join(root, at.file)),
      true,
      `${at.id} arquivo ausente: ${at.file}`,
    )
    assert.match(
      packageJson,
      new RegExp(`"${at.script}"`),
      `${at.id} script ausente: ${at.script}`,
    )
    assert.match(docSuite, new RegExp(at.file.replace(/\./g, '\\.')))
  }
  console.log('ok — AT-DOC-04: registry AT-DOC-00…05 completo')

  // ═══════════════════════════════════════════════════════════════════════════
  // Documentation Sync
  // ═══════════════════════════════════════════════════════════════════════════
  const docs = [
    'implementation/document_ingestion/PR_DOC_06_FINAL_CLEANUP.md',
    'implementation/document_ingestion/AV_DOC_02_PREPARATION.md',
    'implementation/document_ingestion/SPRINT_DOC_ACCEPTANCE.md',
    'implementation/document_ingestion/SPRINT_DOC_CONFORMITY_MATRIX.md',
    'implementation/document_ingestion/DOCUMENT_INGESTION_EPIC_PLAN.md',
    'implementation/document_ingestion/PR_DOC_05_KNOWLEDGE_HANDOFF.md',
    'implementation/document_ingestion/DOC_01_PHYSICAL_UPLOAD_ARCHITECTURE.md',
    'implementation/document_ingestion/AV_DOC_01_ARCHITECTURE_GATE.md',
    'knowledge_layer/README.md',
  ] as const

  for (const doc of docs) {
    assert.equal(existsSync(join(root, doc)), true, `doc ausente: ${doc}`)
  }

  const pr06 = read(
    'implementation/document_ingestion/PR_DOC_06_FINAL_CLEANUP.md',
  )
  assert.match(pr06, /Status.*Implementado|Concluído/i)
  assert.match(pr06, /document-ingestion-runtime-complete/)
  assert.match(pr06, /AT-DOC-04/)
  assert.match(pr06, /AT-DOC-05/)
  assert.match(pr06, /AV-DOC-02/)

  const acceptance = read(
    'implementation/document_ingestion/SPRINT_DOC_ACCEPTANCE.md',
  )
  assert.match(acceptance, /PR-DOC-06/)
  assert.match(acceptance, /document-ingestion-runtime-complete/)
  assert.match(acceptance, /AT-DOC-04/)
  assert.match(acceptance, /AT-DOC-05/)

  const matrix = read(
    'implementation/document_ingestion/SPRINT_DOC_CONFORMITY_MATRIX.md',
  )
  assert.match(matrix, /PR-DOC-06/)
  assert.match(matrix, /document-ingestion-runtime-complete/)
  assert.match(matrix, /AT-DOC-04/)
  assert.match(matrix, /AT-DOC-05/)

  const epic = read(
    'implementation/document_ingestion/DOCUMENT_INGESTION_EPIC_PLAN.md',
  )
  assert.match(epic, /PR-DOC-06/)
  assert.match(epic, /document-ingestion-runtime-complete/)
  assert.match(epic, /AT-DOC-04/)
  assert.match(epic, /AT-DOC-05/)

  const readme = read('knowledge_layer/README.md')
  assert.match(readme, /PR-DOC-06/)
  assert.match(readme, /document-ingestion-runtime-complete/)
  assert.match(
    readme,
    /AT-DOC-00…05|AT-DOC-00\.\.\.05|AT-DOC-00…AT-DOC-05|AT-DOC-05/,
  )
  assert.match(readme, /test:doc-architecture/)
  console.log('ok — AT-DOC-04: Documentation Sync')

  console.log(
    'ok — at-doc-04-document-ingestion-architecture (AT-DOC-04) — Document Ingestion Architecture · PR-DOC-06',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
