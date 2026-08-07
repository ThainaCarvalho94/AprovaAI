/**
 * PR-DOC-04/05 — Upload Lifecycle & file_ref Emission (AT-DOC-02).
 *
 * Valida: lifecycle · emissão de file_ref · imutabilidade ·
 * ausência de Signed URL · ausência de bytes.
 * Handoff KS coberto em AT-DOC-03.
 *
 * Executar: npm run test:doc-upload-lifecycle
 * Suite: npm run test:doc · npm run test:all
 */
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { createKnowledgeServices } from '@/knowledge_layer'

import {
  FILE_REF_PREFIX,
  UPLOAD_SERVICE_META,
  UPLOAD_STATE_ORDER,
  UploadError,
  createSupabaseStorageAdapter,
  createUploadService,
  emitCanonicalFileRef,
  isCanonicalFileRef,
  parseCanonicalFileRef,
} from '../index'

const root = join(process.cwd())

function read(rel: string) {
  return readFileSync(join(root, rel), 'utf8')
}

function stripComments(src: string) {
  return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')
}

const CHECKSUM =
  '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef'

const REQUEST = {
  intent: 'upload-document',
  scope: { workspace_id: 'ws-1', user_id: 'user-1', owner_id: 'owner-1' },
  filename: 'edital.pdf',
  content_type: 'application/pdf',
  size_bytes: 2048,
  checksum: CHECKSUM,
  correlation_ref: null,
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
  assert.equal(UPLOAD_SERVICE_META.bytesTransfer, false)
  assert.equal(UPLOAD_SERVICE_META.wired, true)
  assert.equal(UPLOAD_SERVICE_META.ocr, false)
  assert.equal(UPLOAD_SERVICE_META.processing, false)

  for (const state of [
    'selected',
    'uploading',
    'uploaded',
    'registered',
    'cancelled',
    'failed',
    'duplicate',
  ] as const) {
    assert.ok(UPLOAD_STATE_ORDER.includes(state), `estado ausente: ${state}`)
  }
  console.log('ok — metadata document-ingestion-runtime-complete')

  // -- file_ref canônico -----------------------------------------------------
  const sample = emitCanonicalFileRef({
    owner_id: 'owner-1',
    yyyy: '2026',
    mm: '08',
    upload_id: 'upl_abc',
  })
  assert.equal(
    sample,
    'storage://user-uploads/owner-1/2026/08/upl_abc',
  )
  assert.equal(sample.startsWith(FILE_REF_PREFIX), true)
  assert.equal(isCanonicalFileRef(sample), true)
  assert.equal(isCanonicalFileRef('https://signed.example/x?token=1'), false)
  assert.equal(isCanonicalFileRef('file://upload/upl_abc'), false)
  assert.deepEqual(parseCanonicalFileRef(sample), {
    owner_id: 'owner-1',
    yyyy: '2026',
    mm: '08',
    upload_id: 'upl_abc',
  })
  console.log('ok — file_ref canônico storage://user-uploads/…')

  // -- Lifecycle happy path --------------------------------------------------
  const composition = createUploadService({
    storageAdapter: createSupabaseStorageAdapter(),
    knowledgeServices: createKnowledgeServices(),
  })
  const { upload } = composition

  const status = upload.getStatus()
  assert.equal(status.status, 'document-ingestion-runtime-complete')
  assert.equal(status.phase, 'PR-DOC-06')
  assert.equal(status.upload, true)
  assert.equal(status.fileReference, true)
  assert.equal(status.handoff, true)
  assert.equal(status.bytesTransfer, false)
  assert.equal(status.wired, true)

  const registration = await upload.registerUpload(REQUEST)
  assert.equal(registration.state, 'selected')
  assert.equal(registration.file_ref, null)
  assert.equal(registration.owner_id, 'owner-1')
  assert.ok(registration.upload_id.length > 0)

  const resolvedSelected = await upload.resolveUpload(registration.upload_id)
  assert.equal(resolvedSelected.state, 'selected')
  assert.deepEqual(resolvedSelected.history, ['selected'])

  const completed = await upload.completeUpload({
    upload_id: registration.upload_id,
    checksum: CHECKSUM,
    size_bytes: 2048,
    content_type: 'application/pdf',
  })
  assert.equal(completed.state, 'uploaded')
  assert.equal(completed.file_ref, null)
  assert.equal(completed.stored_bytes, false)
  assert.ok(completed.object_ref.length > 0)
  assert.equal(completed.object_ref.includes('http'), false)
  assert.equal(completed.object_ref.includes('token'), false)

  const afterComplete = await upload.resolveUpload(registration.upload_id)
  assert.equal(afterComplete.state, 'uploaded')
  assert.ok(afterComplete.history.includes('uploading'))
  assert.ok(afterComplete.history.includes('uploaded'))

  const reference = await upload.emitFileReference(registration.upload_id)
  assert.equal(reference.state, 'registered')
  assert.equal(reference.immutable, true)
  assert.equal(reference.is_file_ref, true)
  assert.equal(reference.contains_signed_url, false)
  assert.equal(reference.contains_bytes, false)
  assert.equal(reference.contains_token, false)
  assert.equal(isCanonicalFileRef(reference.file_ref), true)
  assert.equal(reference.file_ref.startsWith('http'), false)
  assert.equal(/token=|signature=|https?:\/\//i.test(reference.file_ref), false)

  const registered = await upload.resolveUpload(registration.upload_id)
  assert.equal(registered.state, 'registered')
  assert.equal(registered.file_ref, reference.file_ref)
  assert.ok(registered.registered_at)
  console.log('ok — lifecycle selected → uploading → uploaded → registered')

  // -- Imutabilidade ---------------------------------------------------------
  const again = await upload.emitFileReference(registration.upload_id)
  assert.equal(again.file_ref, reference.file_ref)
  assert.equal(again.immutable, true)

  await assert.rejects(
    () => upload.cancelUpload(registration.upload_id),
    (err: unknown) =>
      err instanceof UploadError && err.code === 'INVALID_STATE',
  )
  const still = await upload.resolveUpload(registration.upload_id)
  assert.equal(still.file_ref, reference.file_ref)
  assert.equal(still.state, 'registered')
  console.log('ok — file_ref imutável')

  // -- Cancel pré-handoff ----------------------------------------------------
  const reg2 = await upload.registerUpload({
    ...REQUEST,
    filename: 'outro.pdf',
    checksum: null,
  })
  const cancelled = await upload.cancelUpload(reg2.upload_id)
  assert.equal(cancelled.state, 'cancelled')
  assert.equal(cancelled.file_ref, null)
  console.log('ok — cancel seguro pré-handoff')

  // -- Dedup (A) → duplicate -------------------------------------------------
  const reg3 = await upload.registerUpload(REQUEST)
  await upload.completeUpload({
    upload_id: reg3.upload_id,
    checksum: CHECKSUM,
    size_bytes: 2048,
    content_type: 'application/pdf',
  })
  const dup = await upload.emitFileReference(reg3.upload_id)
  assert.equal(dup.state, 'duplicate')
  assert.equal(dup.file_ref, reference.file_ref)
  assert.equal(dup.immutable, true)
  console.log('ok — dedup (A) reutiliza file_ref · estado duplicate')

  // -- listUploads + aliases -------------------------------------------------
  const listed = await upload.listUploads({ workspace_id: 'ws-1' })
  assert.ok(listed.length >= 3)

  const viaSelect = await upload.select({
    ...REQUEST,
    filename: 'via-select.pdf',
    checksum: null,
  })
  assert.equal(viaSelect.state, 'selected')
  const viaUpload = await upload.upload(viaSelect.upload_id)
  assert.equal(viaUpload.state, 'uploaded')
  const viaRegister = await upload.register(viaSelect.upload_id)
  assert.equal(viaRegister.state, 'registered')
  assert.equal(isCanonicalFileRef(viaRegister.file_ref), true)
  const job = await upload.getJob(viaSelect.upload_id)
  assert.equal(job.file_ref, viaRegister.file_ref)
  console.log('ok — listUploads + aliases select/upload/register/getJob')

  // -- Ausência de Signed URL / bytes · handoff KS em AT-DOC-03 --------------
  await assert.rejects(
    () => composition.storageAdapter.resolveObject('object://x'),
    (err: unknown) =>
      err instanceof UploadError && err.code === 'NOT_WIRED',
  )

  const put = await composition.storageAdapter.putObject({
    upload_id: 'upl_structural',
    path_hint: 'owner-1/2026/08/upl_structural',
    content_type: 'application/pdf',
    size_bytes: 1,
    checksum: CHECKSUM,
  })
  assert.equal(put.stored, false)
  assert.equal(put.object_ref.includes('http'), false)

  const signed = composition.storageAdapter.resolveSignedUrl({
    object_path: 'owner-1/2026/08/upl/x.pdf',
    purpose: 'read',
  })
  assert.equal(signed.url, null)
  assert.equal(signed.issued, false)
  assert.equal(signed.is_file_ref, false)

  const serviceSrc = stripComments(
    read('application/upload/services/upload.service.ts'),
  )
  assert.equal(
    /\b(supabase\.storage|createSignedUrl|arrayBuffer|Buffer\.from|FormData|createReadStream|pdf-parse|tesseract|openai)\b/.test(
      serviceSrc,
    ),
    false,
    'Upload Service não deve ter bytes / OCR / IA',
  )
  console.log('ok — ausência Signed URL · bytes')

  // -- Docs ------------------------------------------------------------------
  assert.equal(
    existsSync(
      join(
        root,
        'implementation/document_ingestion/PR_DOC_04_UPLOAD_LIFECYCLE.md',
      ),
    ),
    true,
    'PR_DOC_04_UPLOAD_LIFECYCLE.md ausente',
  )
  const prDoc = read(
    'implementation/document_ingestion/PR_DOC_04_UPLOAD_LIFECYCLE.md',
  )
  assert.ok(/AT-DOC-02/.test(prDoc))
  assert.ok(/upload-lifecycle-runtime/.test(prDoc))
  assert.ok(/storage:\/\/user-uploads\//.test(prDoc))
  console.log('ok — docs PR-DOC-04 presentes')

  // -- KL intacto ------------------------------------------------------------
  assert.equal(existsSync(join(root, 'knowledge_layer/upload')), false)
  const klIndex = read('knowledge_layer/index.ts')
  assert.equal(
    /emitCanonicalFileRef|upload-lifecycle-runtime|knowledge-handoff-runtime|document-ingestion-runtime-complete|createUploadService/.test(
      klIndex,
    ),
    false,
  )
  console.log('ok — Knowledge Layer sem Upload / file_ref emission')

  console.log(
    'ok — at-doc-02-upload-lifecycle (AT-DOC-02) — lifecycle + file_ref · PR-DOC-06',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
