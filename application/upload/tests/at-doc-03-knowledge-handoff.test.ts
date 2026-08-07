/**
 * PR-DOC-05 — Knowledge Services Handoff (AT-DOC-03).
 *
 * Valida: Upload → KS · Product Publication · Acquisition · Correlation ·
 * ausência de bypass · uso exclusivo da API pública `@/knowledge_layer`.
 *
 * Executar: npm run test:doc-knowledge-handoff
 * Suite: npm run test:doc · npm run test:all
 */
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

import { createKnowledgeServices } from '@/knowledge_layer'

import {
  UPLOAD_SERVICE_META,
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

const CHECKSUM =
  '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef'

const REQUEST = {
  intent: 'upload-document',
  scope: { workspace_id: 'ws-handoff', user_id: 'user-1', owner_id: 'owner-1' },
  filename: 'edital.pdf',
  content_type: 'application/pdf',
  size_bytes: 4096,
  checksum: CHECKSUM,
  correlation_ref: null,
}

const FORBIDDEN_UPLOAD_IMPORT =
  /from\s+['"](?:@\/)?knowledge_layer\/(?:core|processing|repositories|search|intelligence|acquisition|product_publication|product_flow|services|ports|factories|internal|integration)(?:\/[^'"]*)?['"]|from\s+['"]@\/(?:consumer_integration|learning_engine)(?:\/[^'"]*)?['"]/i

const FORBIDDEN_RUNTIME_SYMBOLS =
  /\b(createSearchRuntime|createIntelligenceRuntime|createConsumerIntegrationRuntime|createLearningEngine|createAcquisitionRuntime|createProductPublicationRuntime|createProductFlow)\b/

async function registerReady(upload: ReturnType<typeof createUploadService>['upload']) {
  const registration = await upload.registerUpload(REQUEST)
  await upload.completeUpload({
    upload_id: registration.upload_id,
    checksum: CHECKSUM,
    size_bytes: 4096,
    content_type: 'application/pdf',
  })
  const reference = await upload.emitFileReference(registration.upload_id)
  return { registration, reference }
}

async function run() {
  // -- Metadata --------------------------------------------------------------
  assert.equal(
    UPLOAD_SERVICE_META.status,
    'document-ingestion-runtime-complete',
  )
  assert.equal(UPLOAD_SERVICE_META.phase, 'PR-DOC-06')
  assert.equal(UPLOAD_SERVICE_META.storage, true)
  assert.equal(UPLOAD_SERVICE_META.upload, true)
  assert.equal(UPLOAD_SERVICE_META.fileReference, true)
  assert.equal(UPLOAD_SERVICE_META.knowledgeServices, true)
  assert.equal(UPLOAD_SERVICE_META.handoff, true)
  assert.equal(UPLOAD_SERVICE_META.correlation, true)
  assert.equal(UPLOAD_SERVICE_META.wired, true)
  assert.equal(UPLOAD_SERVICE_META.bytesTransfer, false)
  assert.equal(UPLOAD_SERVICE_META.ocr, false)
  assert.equal(UPLOAD_SERVICE_META.processing, false)
  assert.equal(UPLOAD_SERVICE_META.publicDoorKnowledge, '@/knowledge_layer')
  console.log('ok — metadata document-ingestion-runtime-complete')

  const composition = createUploadService({
    storageAdapter: createSupabaseStorageAdapter(),
    knowledgeServices: createKnowledgeServices(),
  })
  const { upload, knowledgeUpload, correlation } = composition

  const status = upload.getStatus()
  assert.equal(status.status, 'document-ingestion-runtime-complete')
  assert.equal(status.phase, 'PR-DOC-06')
  assert.equal(status.handoff, true)
  assert.equal(status.correlation, true)
  assert.equal(status.wired, true)
  assert.equal(knowledgeUpload.getPortStatus().wired, true)
  assert.equal(knowledgeUpload.getPortStatus().phase, 'PR-DOC-06')
  assert.equal(correlation.getPortStatus().wired, true)

  // -- Upload → KS handoff ---------------------------------------------------
  const { registration, reference } = await registerReady(upload)
  assert.equal(isCanonicalFileRef(reference.file_ref), true)

  const handoff = await upload.handoffToKnowledge(registration.upload_id)
  assert.equal(handoff.accepted, true)
  assert.equal(handoff.upload_id, registration.upload_id)
  assert.equal(handoff.file_ref, reference.file_ref)
  assert.ok(handoff.import_id.length > 0)
  assert.ok(handoff.acquisition_job_id.length > 0)
  assert.ok(handoff.source_id.length > 0)
  assert.ok(handoff.correlation_id.length > 0)
  assert.ok(handoff.handed_off_at.length > 0)
  console.log('ok — Upload → KS handoffToKnowledge')

  // -- Product Publication (createImport) ------------------------------------
  const kl = createKnowledgeServices()
  // Handoff already created Import via composition's KS instance.
  // Validate via correlation + second handoff path uses public import API shape.
  const adapterSrc = stripComments(
    read('application/upload/internal/knowledge-upload.adapter.ts'),
  )
  assert.ok(
    /productPublication\.import\.createImport/.test(adapterSrc),
    'adapter deve chamar productPublication.import.createImport',
  )
  assert.ok(
    /acquisition\.registerSource/.test(adapterSrc),
    'adapter deve chamar acquisition.registerSource',
  )
  assert.ok(
    /acquisition\.createJob/.test(adapterSrc),
    'adapter deve chamar acquisition.createJob',
  )
  assert.equal(
    /createAcquisitionRuntime|createProductPublicationRuntime/.test(adapterSrc),
    false,
    'adapter não deve chamar create*Runtime',
  )
  console.log('ok — Product Publication · Acquisition APIs públicas')

  // -- Acquisition resolveJob ------------------------------------------------
  const job = await upload.resolveKnowledgeJob(registration.upload_id)
  assert.equal(job.job_id, handoff.acquisition_job_id)
  assert.ok(job.state.length > 0)
  assert.ok(job.source_id.length > 0)
  console.log('ok — Acquisition resolveKnowledgeJob')

  // -- Correlation completa --------------------------------------------------
  const corr = await upload.resolveCorrelation(registration.upload_id)
  assert.equal(corr.upload_id, registration.upload_id)
  assert.equal(corr.file_ref, reference.file_ref)
  assert.equal(corr.import_id, handoff.import_id)
  assert.equal(corr.acquisition_job_id, handoff.acquisition_job_id)
  assert.equal(corr.source_id, handoff.source_id)
  assert.equal(corr.document_id, null)
  assert.equal(corr.checksum, CHECKSUM)
  assert.equal(corr.size_bytes, 4096)
  assert.ok(corr.history.length >= 1)
  assert.equal(corr.history[0]!.event, 'knowledge_handoff')
  assert.equal(corr.history[0]!.import_id, handoff.import_id)
  console.log('ok — Correlation upload→file_ref→import→job→source')

  // -- Idempotência / retry --------------------------------------------------
  const again = await upload.handoffToKnowledge(registration.upload_id)
  assert.equal(again.import_id, handoff.import_id)
  assert.equal(again.acquisition_job_id, handoff.acquisition_job_id)

  const retry = await upload.retryHandoff(registration.upload_id)
  assert.equal(retry.accepted, true)
  assert.equal(retry.import_id, handoff.import_id)
  console.log('ok — idempotência handoff + retryHandoff')

  // -- Pré-condições ---------------------------------------------------------
  const early = await upload.registerUpload({
    ...REQUEST,
    filename: 'early.pdf',
    checksum: null,
  })
  await assert.rejects(
    () => upload.handoffToKnowledge(early.upload_id),
    (err: unknown) =>
      err instanceof UploadError && err.code === 'INVALID_STATE',
  )
  console.log('ok — handoff rejeita pré-registered')

  // -- Ausência de bypass ----------------------------------------------------
  const files = listTsFiles('application/upload')
  for (const file of files) {
    const src = stripComments(read(file))
    assert.equal(
      FORBIDDEN_UPLOAD_IMPORT.test(src),
      false,
      `import proibido (bypass) em ${file}`,
    )
    assert.equal(
      FORBIDDEN_RUNTIME_SYMBOLS.test(src),
      false,
      `create*Runtime em ${file}`,
    )
  }

  const adapterOnlyKl = /from\s+['"]@\/knowledge_layer['"]/.test(adapterSrc)
  assert.equal(adapterOnlyKl, true, 'adapter importa só @/knowledge_layer')

  assert.equal(existsSync(join(root, 'knowledge_layer/upload')), false)
  const klIndex = read('knowledge_layer/index.ts')
  assert.equal(
    /createUploadService|knowledge-handoff-runtime|document-ingestion-runtime-complete|handoffToKnowledge/.test(
      klIndex,
    ),
    false,
  )

  // Prove Public API works independently (Acquire ≠ Publish preserved)
  const pubImport = await kl.productPublication.import.createImport({
    intent: 'at-doc-03-probe',
    scope: { workspace_id: 'ws-probe', user_id: null, scope: null },
    channel: 'manual',
    asset_ref: reference.file_ref,
    source_label: 'probe',
    source_kind: 'imported',
    format_hint: 'application/pdf',
    library_id: null,
  })
  assert.ok(pubImport.import_id)
  assert.equal(pubImport.asset_ref, reference.file_ref)

  const source = await kl.acquisition.registerSource({
    source: {
      kind: 'imported',
      label: 'probe',
      external_ref: reference.file_ref,
    },
    channel: 'manual',
    scope: { workspace_id: 'ws-probe', user_id: null, scope: null },
  })
  assert.ok(source.source_id)

  const acqJob = await kl.acquisition.createJob({
    intent: 'at-doc-03-probe',
    channel: 'manual',
    scope: { workspace_id: 'ws-probe', user_id: null, scope: null },
    source: {
      kind: 'imported',
      label: 'probe',
      external_ref: reference.file_ref,
    },
    format_hint: 'application/pdf',
  })
  assert.ok(acqJob.job_id)
  assert.equal(acqJob.metadata.publication, false)
  console.log('ok — ausência de bypass · API pública exclusiva · Acquire ≠ Publish')

  // -- file_ref intacto ------------------------------------------------------
  const still = await upload.resolveUpload(registration.upload_id)
  assert.equal(still.file_ref, reference.file_ref)
  assert.equal(still.state, 'registered')
  console.log('ok — file_ref imutável pós-handoff')

  // -- Docs ------------------------------------------------------------------
  assert.equal(
    existsSync(
      join(
        root,
        'implementation/document_ingestion/PR_DOC_05_KNOWLEDGE_HANDOFF.md',
      ),
    ),
    true,
    'PR_DOC_05_KNOWLEDGE_HANDOFF.md ausente',
  )
  const prDoc = read(
    'implementation/document_ingestion/PR_DOC_05_KNOWLEDGE_HANDOFF.md',
  )
  assert.ok(/AT-DOC-03/.test(prDoc))
  assert.ok(/knowledge-handoff-runtime/.test(prDoc))
  assert.ok(/handoffToKnowledge/.test(prDoc))
  assert.ok(/createImport/.test(prDoc))
  console.log('ok — docs PR-DOC-05 presentes')

  console.log(
    'ok — at-doc-03-knowledge-handoff (AT-DOC-03) — KS handoff · PR-DOC-06',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
