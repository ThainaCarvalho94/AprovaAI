/**
 * UploadService — lifecycle + file_ref + handoff KS (PR-DOC-05).
 *
 * Fluxo: selected → uploading → uploaded → registered → handoff KS.
 * Sem bytes · sem parsing · sem OCR · sem IA.
 * Handoff exclusivo via `@/knowledge_layer` (KnowledgeUploadPort).
 */

import {
  assertOpaqueFileRef,
  emitCanonicalFileRef,
  isCanonicalFileRef,
} from '../ports/file-ref'
import type { StorageAdapterPort } from '../ports/storage-adapter.port'
import type {
  KnowledgeHandoff,
  KnowledgeJobView,
  KnowledgeUploadPort,
} from '../ports/knowledge-upload.port'
import type { UploadCorrelationPort } from '../ports/upload-correlation.port'
import type { UploadServicePort } from '../ports/upload-service.port'
import type {
  KnowledgeCorrelation,
  UploadCompletedView,
  UploadCompletionNeed,
  UploadJobView,
  UploadLifecycle,
  UploadMetadata,
  UploadReference,
  UploadRegistration,
  UploadRequest,
  UploadScope,
  UploadState,
  UploadStatusView,
} from '../ports/public-types'
import { UPLOAD_STATE_ORDER } from '../ports/public-types'
import { UPLOAD_SERVICE_META } from '../runtime-meta'
import { UploadError } from './errors'
import {
  assertValidRequest,
  type UploadValidationService,
} from './upload-validation.service'

export type UploadApplicationServiceDeps = {
  storageAdapter: StorageAdapterPort
  knowledgeUpload: KnowledgeUploadPort
  correlation: UploadCorrelationPort
  validation: UploadValidationService
}

type SessionRecord = {
  upload_id: string
  state: UploadState
  owner_id: string
  workspace_id: string
  user_id: string | null
  filename: string
  content_type: string
  size_bytes: number | null
  checksum: string | null
  correlation_ref: string | null
  file_ref: string | null
  object_ref: string | null
  error_code: string | null
  created_at: string
  updated_at: string
  registered_at: string | null
  history: UploadState[]
  yyyy: string
  mm: string
}

const SHA256_HEX = /^[a-f0-9]{64}$/i
const ID_SAFE = /^[a-zA-Z0-9._:-]{1,128}$/

function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n)
}

function nowIso(): string {
  return new Date().toISOString()
}

function newUploadId(): string {
  const rand = Math.random().toString(36).slice(2, 10)
  return `upl_${Date.now().toString(36)}_${rand}`
}

function resolveOwnerId(scope: UploadScope): string {
  const owner = scope.owner_id?.trim() || scope.user_id?.trim() || ''
  if (!owner || !ID_SAFE.test(owner)) {
    throw new UploadError(
      'INVALID_INPUT',
      'Upload Service: owner_id (ou user_id) obrigatório e válido para registerUpload.',
    )
  }
  return owner
}

function toLifecycle(session: SessionRecord): UploadLifecycle {
  return {
    upload_id: session.upload_id,
    state: session.state,
    owner_id: session.owner_id,
    workspace_id: session.workspace_id,
    filename: session.filename,
    content_type: session.content_type,
    size_bytes: session.size_bytes,
    checksum: session.checksum,
    file_ref: session.file_ref,
    object_ref: session.object_ref,
    correlation_ref: session.correlation_ref,
    error_code: session.error_code,
    created_at: session.created_at,
    updated_at: session.updated_at,
    registered_at: session.registered_at,
    history: [...session.history],
  }
}

function toJobView(session: SessionRecord): UploadJobView {
  return {
    upload_id: session.upload_id,
    state: session.state,
    descriptor: {
      upload_id: session.upload_id,
      state: session.state,
      filename: session.filename,
      content_type: session.content_type,
      size_bytes: session.size_bytes,
      file_ref: session.file_ref,
      created_at: session.created_at,
    },
    file_ref: session.file_ref,
    checksum: session.checksum,
    size_bytes: session.size_bytes,
    format_hint: session.content_type || null,
    error_code: session.error_code,
  }
}

function transition(
  session: SessionRecord,
  next: UploadState,
  at: string,
): void {
  session.state = next
  session.updated_at = at
  session.history.push(next)
}

export function createUploadApplicationService(
  deps: UploadApplicationServiceDeps,
): UploadServicePort {
  const { storageAdapter, knowledgeUpload, correlation, validation } = deps

  const sessions = new Map<string, SessionRecord>()
  /** Dedup (A): owner_id + checksum → file_ref imutável existente. */
  const fileRefByOwnerChecksum = new Map<string, string>()

  function requireSession(uploadId: string): SessionRecord {
    const session = sessions.get(uploadId)
    if (!session) {
      throw new UploadError(
        'NOT_FOUND',
        `Upload Service: upload_id '${uploadId}' não encontrado.`,
      )
    }
    return session
  }

  function requireRegisteredForHandoff(uploadId: string): SessionRecord {
    if (!uploadId || uploadId.trim() === '') {
      throw new UploadError(
        'INVALID_INPUT',
        'Upload Service: upload_id obrigatório para handoff KS.',
      )
    }
    const session = requireSession(uploadId.trim())
    if (
      (session.state !== 'registered' && session.state !== 'duplicate') ||
      !session.file_ref
    ) {
      throw new UploadError(
        'INVALID_STATE',
        `Upload Service: handoff exige registered|duplicate com file_ref (atual: ${session.state}).`,
      )
    }
    assertOpaqueFileRef(session.file_ref)
    return session
  }

  function toHandoffNeed(session: SessionRecord) {
    return {
      upload_id: session.upload_id,
      file_ref: session.file_ref as string,
      checksum: session.checksum,
      size_bytes: session.size_bytes,
      format_hint: session.content_type || null,
      correlation_ref: session.correlation_ref,
      workspace_id: session.workspace_id,
      user_id: session.user_id,
      source_label: session.filename || null,
    }
  }

  function dedupKey(ownerId: string, checksum: string): string {
    return `${ownerId}::${checksum.trim().toLowerCase()}`
  }

  async function registerUpload(
    request: UploadRequest,
  ): Promise<UploadRegistration> {
    assertValidRequest(validation, request)
    const owner_id = resolveOwnerId(request.scope)
    const at = new Date()
    const created_at = at.toISOString()
    const upload_id = newUploadId()
    const yyyy = String(at.getUTCFullYear())
    const mm = pad2(at.getUTCMonth() + 1)

    const session: SessionRecord = {
      upload_id,
      state: 'selected',
      owner_id,
      workspace_id: request.scope.workspace_id.trim(),
      user_id: request.scope.user_id,
      filename: request.filename.trim(),
      content_type: request.content_type.trim(),
      size_bytes: request.size_bytes,
      checksum: request.checksum,
      correlation_ref: request.correlation_ref,
      file_ref: null,
      object_ref: null,
      error_code: null,
      created_at,
      updated_at: created_at,
      registered_at: null,
      history: ['selected'],
      yyyy,
      mm,
    }
    sessions.set(upload_id, session)

    return {
      upload_id,
      state: 'selected',
      owner_id,
      workspace_id: session.workspace_id,
      filename: session.filename,
      content_type: session.content_type,
      size_bytes: session.size_bytes,
      checksum: session.checksum,
      correlation_ref: session.correlation_ref,
      created_at,
      file_ref: null,
    }
  }

  async function completeUpload(
    need: UploadCompletionNeed,
  ): Promise<UploadCompletedView> {
    if (!need.upload_id || need.upload_id.trim() === '') {
      throw new UploadError(
        'INVALID_INPUT',
        'Upload Service: upload_id obrigatório em completeUpload.',
      )
    }

    const session = requireSession(need.upload_id.trim())
    if (session.state !== 'selected' && session.state !== 'uploading') {
      throw new UploadError(
        'INVALID_STATE',
        `Upload Service: completeUpload exige estado selected|uploading (atual: ${session.state}).`,
      )
    }

    const at = nowIso()
    if (session.state === 'selected') {
      transition(session, 'uploading', at)
    }

    if (need.checksum !== null && need.checksum !== undefined) {
      const trimmed = need.checksum.trim()
      if (trimmed && !SHA256_HEX.test(trimmed)) {
        transition(session, 'failed', nowIso())
        session.error_code = 'checksum_invalid'
        throw new UploadError(
          'INVALID_INPUT',
          'Upload Service: checksum deve ser SHA-256 hex (64 chars).',
        )
      }
      if (trimmed) session.checksum = trimmed.toLowerCase()
    }
    if (need.size_bytes !== null && need.size_bytes !== undefined) {
      if (
        typeof need.size_bytes !== 'number' ||
        !Number.isFinite(need.size_bytes) ||
        need.size_bytes < 0
      ) {
        transition(session, 'failed', nowIso())
        session.error_code = 'size_bytes_invalid'
        throw new UploadError(
          'INVALID_INPUT',
          'Upload Service: size_bytes inválido.',
        )
      }
      session.size_bytes = need.size_bytes
    }
    if (need.content_type && need.content_type.trim()) {
      session.content_type = need.content_type.trim()
    }

    const put = await storageAdapter.putObject({
      upload_id: session.upload_id,
      path_hint: `${session.owner_id}/${session.yyyy}/${session.mm}/${session.upload_id}`,
      content_type: session.content_type,
      size_bytes: session.size_bytes,
      checksum: session.checksum,
    })

    session.object_ref = put.object_ref
    transition(session, 'uploaded', nowIso())

    return {
      upload_id: session.upload_id,
      state: 'uploaded',
      object_ref: put.object_ref,
      checksum: session.checksum,
      size_bytes: session.size_bytes,
      content_type: session.content_type,
      file_ref: null,
      stored_bytes: false,
      completed_at: session.updated_at,
    }
  }

  async function emitFileReference(
    uploadId: string,
  ): Promise<UploadReference> {
    if (!uploadId || uploadId.trim() === '') {
      throw new UploadError(
        'INVALID_INPUT',
        'Upload Service: upload_id obrigatório em emitFileReference.',
      )
    }

    const session = requireSession(uploadId.trim())

    // Imutabilidade: reemitir o mesmo file_ref se já registered/duplicate.
    if (
      (session.state === 'registered' || session.state === 'duplicate') &&
      session.file_ref
    ) {
      assertOpaqueFileRef(session.file_ref)
      return {
        upload_id: session.upload_id,
        file_ref: session.file_ref,
        state: session.state === 'duplicate' ? 'duplicate' : 'registered',
        owner_id: session.owner_id,
        checksum: session.checksum,
        size_bytes: session.size_bytes,
        format_hint: session.content_type || null,
        immutable: true,
        is_file_ref: true,
        contains_signed_url: false,
        contains_bytes: false,
        contains_token: false,
        emitted_at: session.registered_at ?? session.updated_at,
      }
    }

    if (session.state !== 'uploaded') {
      throw new UploadError(
        'INVALID_STATE',
        `Upload Service: emitFileReference exige estado uploaded (atual: ${session.state}).`,
      )
    }

    const emitted_at = nowIso()
    let file_ref: string
    let state: 'registered' | 'duplicate' = 'registered'

    if (session.checksum && SHA256_HEX.test(session.checksum)) {
      const key = dedupKey(session.owner_id, session.checksum)
      const existing = fileRefByOwnerChecksum.get(key)
      if (existing && isCanonicalFileRef(existing)) {
        file_ref = existing
        state = 'duplicate'
      } else {
        file_ref = emitCanonicalFileRef({
          owner_id: session.owner_id,
          yyyy: session.yyyy,
          mm: session.mm,
          upload_id: session.upload_id,
        })
        fileRefByOwnerChecksum.set(key, file_ref)
      }
    } else {
      file_ref = emitCanonicalFileRef({
        owner_id: session.owner_id,
        yyyy: session.yyyy,
        mm: session.mm,
        upload_id: session.upload_id,
      })
    }

    assertOpaqueFileRef(file_ref)
    session.file_ref = file_ref
    session.registered_at = emitted_at
    transition(session, state, emitted_at)

    return {
      upload_id: session.upload_id,
      file_ref,
      state,
      owner_id: session.owner_id,
      checksum: session.checksum,
      size_bytes: session.size_bytes,
      format_hint: session.content_type || null,
      immutable: true,
      is_file_ref: true,
      contains_signed_url: false,
      contains_bytes: false,
      contains_token: false,
      emitted_at,
    }
  }

  async function resolveUpload(uploadId: string): Promise<UploadLifecycle> {
    if (!uploadId || uploadId.trim() === '') {
      throw new UploadError(
        'INVALID_INPUT',
        'Upload Service: upload_id obrigatório em resolveUpload.',
      )
    }
    return toLifecycle(requireSession(uploadId.trim()))
  }

  async function handoffToKnowledge(
    uploadId: string,
  ): Promise<KnowledgeHandoff> {
    const session = requireRegisteredForHandoff(uploadId)
    return knowledgeUpload.handoffToKnowledge(toHandoffNeed(session))
  }

  async function resolveKnowledgeJob(
    uploadId: string,
  ): Promise<KnowledgeJobView> {
    const session = requireRegisteredForHandoff(uploadId)
    const corr = await correlation.resolveCorrelation(session.upload_id)
    if (!corr.acquisition_job_id) {
      throw new UploadError(
        'INVALID_STATE',
        'Upload Service: nenhum acquisition_job_id correlacionado — execute handoffToKnowledge primeiro.',
      )
    }
    return knowledgeUpload.resolveKnowledgeJob(corr.acquisition_job_id)
  }

  async function resolveCorrelation(
    uploadId: string,
  ): Promise<KnowledgeCorrelation> {
    if (!uploadId || uploadId.trim() === '') {
      throw new UploadError(
        'INVALID_INPUT',
        'Upload Service: upload_id obrigatório em resolveCorrelation.',
      )
    }
    requireSession(uploadId.trim())
    return correlation.resolveCorrelation(uploadId.trim())
  }

  async function retryHandoff(uploadId: string): Promise<KnowledgeHandoff> {
    const session = requireRegisteredForHandoff(uploadId)
    return knowledgeUpload.retryHandoff(toHandoffNeed(session))
  }

  async function cancelUpload(uploadId: string): Promise<UploadLifecycle> {
    if (!uploadId || uploadId.trim() === '') {
      throw new UploadError(
        'INVALID_INPUT',
        'Upload Service: upload_id obrigatório em cancelUpload.',
      )
    }
    const session = requireSession(uploadId.trim())

    if (
      session.state === 'registered' ||
      session.state === 'duplicate'
    ) {
      throw new UploadError(
        'INVALID_STATE',
        'Upload Service: cancel seguro apenas pré-handoff (antes de registered/duplicate). file_ref é imutável.',
      )
    }
    if (session.state === 'cancelled') {
      return toLifecycle(session)
    }
    if (session.state === 'failed') {
      throw new UploadError(
        'INVALID_STATE',
        'Upload Service: sessão já em failed — não cancelável.',
      )
    }

    transition(session, 'cancelled', nowIso())
    session.error_code = 'cancelled'
    return toLifecycle(session)
  }

  async function listUploads(
    scope?: Partial<UploadScope> | null,
  ): Promise<UploadLifecycle[]> {
    const all = [...sessions.values()].map(toLifecycle)
    if (!scope) return all

    return all.filter((item) => {
      if (
        scope.workspace_id &&
        item.workspace_id !== scope.workspace_id.trim()
      ) {
        return false
      }
      if (scope.owner_id && item.owner_id !== scope.owner_id.trim()) {
        return false
      }
      if (scope.user_id != null) {
        const session = sessions.get(item.upload_id)
        if (!session || session.user_id !== scope.user_id) return false
      }
      return true
    })
  }

  return {
    getMetadata(): UploadMetadata {
      return {
        ...UPLOAD_SERVICE_META,
        states: UPLOAD_STATE_ORDER,
      }
    },

    getStatus(): UploadStatusView {
      return {
        status: 'document-ingestion-runtime-complete',
        phase: 'PR-DOC-06',
        storage: true,
        upload: true,
        fileReference: true,
        knowledgeServices: true,
        handoff: true,
        correlation: true,
        bytesTransfer: false,
        wired: true,
      }
    },

    registerUpload,
    completeUpload,
    emitFileReference,
    handoffToKnowledge,
    resolveKnowledgeJob,
    resolveCorrelation,
    retryHandoff,
    resolveUpload,
    cancelUpload,
    listUploads,

    async select(request: UploadRequest): Promise<UploadJobView> {
      const reg = await registerUpload(request)
      return toJobView(requireSession(reg.upload_id))
    },

    async upload(uploadId: string): Promise<UploadJobView> {
      await completeUpload({
        upload_id: uploadId,
        checksum: null,
        size_bytes: null,
        content_type: null,
      })
      return toJobView(requireSession(uploadId))
    },

    async register(uploadId: string): Promise<UploadJobView> {
      await emitFileReference(uploadId)
      return toJobView(requireSession(uploadId))
    },

    async getJob(uploadId: string): Promise<UploadJobView> {
      return toJobView(requireSession(uploadId))
    },
  }
}
