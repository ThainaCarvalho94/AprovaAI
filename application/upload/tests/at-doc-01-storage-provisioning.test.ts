/**
 * PR-DOC-03/04 — Supabase Storage Provisioning (AT-DOC-01).
 *
 * Valida: bucket · path · metadata · adapter · putObject estrutural ·
 * ausência de bytes · policies na migration · signed URL ≠ file_ref.
 *
 * Executar: npm run test:doc-storage-provisioning
 * Suite: npm run test:doc · npm run test:all
 */
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { createKnowledgeServices } from '@/knowledge_layer'

import {
  SIGNED_URL_TTL,
  STORAGE_SIZE_LIMITS,
  USER_UPLOADS_BUCKET,
  UPLOAD_SERVICE_META,
  UploadError,
  createSupabaseStorageAdapter,
  createUploadService,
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

const NEED = {
  owner_id: 'owner-1',
  upload_id: 'upload-abc',
  checksum: CHECKSUM,
  mime: 'application/pdf',
  extension: 'pdf',
  size: 2048,
  created_at: '2026-08-07T12:00:00.000Z',
  at: new Date(Date.UTC(2026, 7, 7)),
}

async function run() {
  // -- Migration / bucket ----------------------------------------------------
  const migrationRel =
    'supabase/migrations/20260807150000_user_uploads_storage.sql'
  assert.equal(
    existsSync(join(root, migrationRel)),
    true,
    'migration user-uploads ausente',
  )
  const migration = read(migrationRel)
  assert.ok(/user-uploads/.test(migration), 'bucket user-uploads na migration')
  assert.ok(/public\s*=\s*false|false/.test(migration), 'bucket privado')
  assert.ok(
    /user_uploads_owner_read/.test(migration),
    'policy Owner Read ausente',
  )
  assert.ok(
    /user_uploads_owner_write/.test(migration),
    'policy Owner Write ausente',
  )
  assert.ok(
    /user_uploads_owner_delete/.test(migration),
    'policy Owner Delete ausente',
  )
  assert.ok(
    /user_uploads_admin_all/.test(migration) && /is_admin\(\)/.test(migration),
    'policy Admin Access ausente',
  )
  assert.ok(
    /Signed URL|signed URL/i.test(migration),
    'documentação Signed URLs na migration',
  )
  assert.equal(
    /insert\s+into\s+storage\.objects\b|\bbytea\b/i.test(migration),
    false,
    'migration não deve inserir objetos/bytes',
  )
  console.log('ok — bucket user-uploads + policies (migration)')

  // -- Adapter / bucket / path / metadata ------------------------------------
  const adapter = createSupabaseStorageAdapter()
  const bucket = adapter.resolveBucket()
  assert.equal(bucket.id, USER_UPLOADS_BUCKET)
  assert.equal(bucket.name, 'user-uploads')
  assert.equal(bucket.public, false)
  assert.equal(bucket.provisioned, true)
  assert.equal(bucket.phase, 'PR-DOC-04')

  const location = adapter.buildStoragePath(NEED)
  assert.equal(location.bucket, 'user-uploads')
  assert.equal(location.yyyy, '2026')
  assert.equal(location.mm, '08')
  assert.equal(
    location.object_path,
    `owner-1/2026/08/upload-abc/${CHECKSUM}.pdf`,
  )
  assert.equal(
    location.logical_path,
    `user-uploads/owner-1/2026/08/upload-abc/${CHECKSUM}.pdf`,
  )

  const reference = adapter.createReference(NEED)
  assert.equal(reference.bucket, 'user-uploads')
  assert.equal(reference.object_path, location.object_path)
  assert.equal(reference.owner_id, 'owner-1')
  assert.equal(reference.upload_id, 'upload-abc')
  assert.equal(reference.checksum, CHECKSUM)
  assert.equal(reference.mime, 'application/pdf')
  assert.equal(reference.extension, 'pdf')
  assert.equal(reference.size, 2048)
  assert.equal(reference.created_at, NEED.created_at)
  assert.equal(reference.is_file_ref, false)

  const metaOk = adapter.validateObjectMetadata({
    owner_id: NEED.owner_id,
    upload_id: NEED.upload_id,
    checksum: NEED.checksum,
    mime: NEED.mime,
    extension: NEED.extension,
    size: NEED.size,
    created_at: NEED.created_at,
  })
  assert.equal(metaOk.valid, true)
  assert.equal(metaOk.metadata?.checksum, CHECKSUM)

  const metaBad = adapter.validateObjectMetadata({
    owner_id: '',
    upload_id: NEED.upload_id,
    checksum: 'not-a-hash',
    mime: NEED.mime,
    extension: '../x',
    size: -1,
    created_at: 'nope',
  })
  assert.equal(metaBad.valid, false)
  assert.ok(metaBad.errors.includes('owner_id_invalid'))
  assert.ok(metaBad.errors.includes('checksum_invalid'))

  const signedWrite = adapter.resolveSignedUrl({
    object_path: location.object_path,
    purpose: 'write',
  })
  assert.equal(signedWrite.url, null)
  assert.equal(signedWrite.issued, false)
  assert.equal(signedWrite.is_file_ref, false)
  assert.equal(signedWrite.expires_in_seconds, SIGNED_URL_TTL.write_seconds)
  assert.equal(signedWrite.bucket, 'user-uploads')

  const signedRead = adapter.resolveSignedUrl({
    object_path: location.object_path,
    purpose: 'read',
  })
  assert.equal(signedRead.is_file_ref, false)
  assert.equal(signedRead.expires_in_seconds, SIGNED_URL_TTL.read_seconds)

  assert.deepEqual(adapter.getAdapterStatus(), {
    storage: true,
    buckets: true,
    wired: false,
    upload: true,
    bytesTransfer: false,
    phase: 'PR-DOC-04',
  })
  console.log('ok — adapter · path · metadata · signed URL view')

  // -- putObject estrutural · resolveObject NOT_WIRED ------------------------
  const put = await adapter.putObject({
    upload_id: NEED.upload_id,
    path_hint: null,
    content_type: NEED.mime,
    size_bytes: NEED.size,
    checksum: NEED.checksum,
  })
  assert.equal(put.stored, false)
  assert.equal(put.upload_id, NEED.upload_id)
  assert.ok(put.object_ref.includes(NEED.upload_id))
  assert.equal(put.object_ref.includes('http'), false)
  assert.equal(put.object_ref.includes('token'), false)

  await assert.rejects(
    () => adapter.resolveObject(location.object_path),
    (err: unknown) =>
      err instanceof UploadError && err.code === 'NOT_WIRED',
  )

  const adapterSrc = stripComments(
    read('application/upload/internal/supabase-storage.adapter.ts'),
  )
  assert.equal(
    /\b(supabase\.storage|createBucket|storage\.from\(|getPublicUrl|createSignedUrl|arrayBuffer|Buffer\.from|FormData|createReadStream)\b/.test(
      adapterSrc,
    ),
    false,
    'adapter não deve fazer upload/download/cliente Storage',
  )
  assert.equal(
    /from\s+['"]@\/lib\/supabase|from\s+['"]@\/knowledge_layer/.test(
      adapterSrc,
    ),
    false,
    'adapter não deve importar supabase client nem knowledge_layer',
  )
  console.log('ok — putObject estrutural · ausência de bytes / download')

  // -- Factory + runtime metadata --------------------------------------------
  assert.equal(
    UPLOAD_SERVICE_META.status,
    'document-ingestion-runtime-complete',
  )
  assert.equal(UPLOAD_SERVICE_META.phase, 'PR-DOC-06')
  assert.equal(UPLOAD_SERVICE_META.handoff, true)
  assert.equal(UPLOAD_SERVICE_META.storage, true)
  assert.equal(UPLOAD_SERVICE_META.upload, true)
  assert.equal(UPLOAD_SERVICE_META.fileReference, true)
  assert.equal(UPLOAD_SERVICE_META.knowledgeServices, true)
  assert.equal(UPLOAD_SERVICE_META.buckets, true)
  assert.equal(UPLOAD_SERVICE_META.bytesTransfer, false)

  assert.ok(STORAGE_SIZE_LIMITS.video_bytes >= 500 * 1024 * 1024)

  const composition = createUploadService({
    storageAdapter: adapter,
    knowledgeServices: createKnowledgeServices(),
  })
  assert.equal(composition.storageAdapter.resolveBucket().id, 'user-uploads')
  const status = composition.upload.getStatus()
  assert.equal(status.status, 'document-ingestion-runtime-complete')
  assert.equal(status.phase, 'PR-DOC-06')
  assert.equal(status.storage, true)
  assert.equal(status.upload, true)
  assert.equal(status.fileReference, true)
  assert.equal(status.handoff, true)
  console.log(
    'ok — factory + runtime metadata document-ingestion-runtime-complete',
  )

  // -- Docs ------------------------------------------------------------------
  assert.equal(
    existsSync(
      join(
        root,
        'implementation/document_ingestion/PR_DOC_03_STORAGE_PROVISIONING.md',
      ),
    ),
    true,
    'PR_DOC_03_STORAGE_PROVISIONING.md ausente',
  )
  const prDoc = read(
    'implementation/document_ingestion/PR_DOC_03_STORAGE_PROVISIONING.md',
  )
  assert.ok(/AT-DOC-01/.test(prDoc))
  assert.ok(/storage-provisioned|user-uploads/.test(prDoc))
  console.log('ok — docs PR-DOC-03 presentes')

  // -- KL sem Storage --------------------------------------------------------
  assert.equal(
    existsSync(join(root, 'knowledge_layer/upload')),
    false,
    'não deve existir knowledge_layer/upload',
  )
  const klIndex = read('knowledge_layer/index.ts')
  assert.equal(
    /createSupabaseStorageAdapter|USER_UPLOADS_BUCKET|document-ingestion-runtime-complete|knowledge-handoff-runtime|upload-lifecycle-runtime/.test(
      klIndex,
    ),
    false,
    'barrel KL não deve exportar Storage Adapter',
  )
  console.log('ok — Knowledge Layer sem Storage')

  console.log(
    'ok — at-doc-01-storage-provisioning (AT-DOC-01) — Storage + put estrutural · PR-DOC-06',
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
