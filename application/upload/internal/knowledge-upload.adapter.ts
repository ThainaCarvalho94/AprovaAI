/**
 * Knowledge Upload Adapter (PR-DOC-05).
 *
 * Handoff oficial Upload → Knowledge Services via porta pública apenas:
 *   kl.productPublication.import.createImport()
 *   kl.acquisition.registerSource()
 *   kl.acquisition.createJob()
 *   kl.acquisition.resolveJob()  (leitura)
 *
 * Nunca createAcquisitionRuntime · internals · repositories.
 * Nunca Search · Intelligence · Foundation · bytes · OCR · IA.
 */

import type { KnowledgeServices } from '@/knowledge_layer'

import { assertOpaqueFileRef } from '../ports/file-ref'
import type {
  KnowledgeHandoff,
  KnowledgeHandoffNeed,
  KnowledgeJobView,
  KnowledgeUploadPort,
} from '../ports/knowledge-upload.port'
import type { UploadCorrelationPort } from '../ports/upload-correlation.port'
import { UploadError } from '../services/errors'

export type KnowledgeUploadAdapterDeps = {
  knowledgeServices: KnowledgeServices
  correlation: UploadCorrelationPort
}

function newCorrelationId(): string {
  const rand = Math.random().toString(36).slice(2, 10)
  return `corr_${Date.now().toString(36)}_${rand}`
}

function validateNeed(need: KnowledgeHandoffNeed): void {
  if (!need?.upload_id?.trim()) {
    throw new UploadError(
      'INVALID_INPUT',
      'KnowledgeUpload: upload_id obrigatório.',
    )
  }
  if (!need.file_ref?.trim()) {
    throw new UploadError(
      'INVALID_INPUT',
      'KnowledgeUpload: file_ref obrigatório.',
    )
  }
  assertOpaqueFileRef(need.file_ref)
  if (!need.workspace_id?.trim()) {
    throw new UploadError(
      'INVALID_INPUT',
      'KnowledgeUpload: workspace_id obrigatório para handoff KS.',
    )
  }
}

export function createKnowledgeUploadAdapter(
  deps: KnowledgeUploadAdapterDeps,
): KnowledgeUploadPort {
  const { knowledgeServices: kl, correlation } = deps
  /** upload_id → último handoff aceito (idempotência / retry). */
  const accepted = new Map<string, KnowledgeHandoff>()

  async function executeHandoff(
    need: KnowledgeHandoffNeed,
    event: string,
  ): Promise<KnowledgeHandoff> {
    validateNeed(need)

    const upload_id = need.upload_id.trim()
    const file_ref = need.file_ref.trim()
    const existing = accepted.get(upload_id)
    if (existing && existing.file_ref === file_ref) {
      return existing
    }

    // 1) Product Publication — porta de entrada (Import)
    const importView = await kl.productPublication.import.createImport({
      intent: 'document-upload-handoff',
      scope: {
        workspace_id: need.workspace_id.trim(),
        user_id: need.user_id,
        scope: null,
      },
      channel: 'drag_drop',
      asset_ref: file_ref,
      source_label: need.source_label,
      source_kind: 'personal',
      format_hint: need.format_hint,
      library_id: null,
    })

    // 2) Acquisition — registerSource (Acquire ≠ Publish)
    const registered = await kl.acquisition.registerSource({
      source: {
        kind: 'personal',
        label: need.source_label,
        external_ref: file_ref,
      },
      channel: 'drag_drop',
      scope: {
        workspace_id: need.workspace_id.trim(),
        user_id: need.user_id,
        scope: null,
      },
    })

    // 3) Acquisition — createJob
    const job = await kl.acquisition.createJob({
      intent: 'document-upload-handoff',
      channel: 'drag_drop',
      scope: {
        workspace_id: need.workspace_id.trim(),
        user_id: need.user_id,
        scope: null,
      },
      source: {
        kind: 'personal',
        label: need.source_label,
        external_ref: file_ref,
      },
      format_hint: need.format_hint,
    })

    const correlation_id = need.correlation_ref?.trim() || newCorrelationId()
    const handed_off_at = new Date().toISOString()

    await correlation.correlate({
      upload_id,
      file_ref,
      import_id: importView.import_id,
      acquisition_job_id: job.job_id,
      source_id: registered.source_id,
      document_id: null,
      checksum: need.checksum,
      size_bytes: need.size_bytes,
      event,
      reason: null,
    })

    const handoff: KnowledgeHandoff = {
      upload_id,
      file_ref,
      accepted: true,
      import_id: importView.import_id,
      acquisition_job_id: job.job_id,
      source_id: registered.source_id,
      correlation_id,
      handed_off_at,
    }

    accepted.set(upload_id, handoff)
    return handoff
  }

  return {
    async handoff(need: KnowledgeHandoffNeed): Promise<KnowledgeHandoff> {
      return executeHandoff(need, 'knowledge_handoff')
    },

    async handoffToKnowledge(
      need: KnowledgeHandoffNeed,
    ): Promise<KnowledgeHandoff> {
      return executeHandoff(need, 'knowledge_handoff')
    },

    async resolveKnowledgeJob(jobId: string): Promise<KnowledgeJobView> {
      if (!jobId || jobId.trim() === '') {
        throw new UploadError(
          'INVALID_INPUT',
          'KnowledgeUpload: job_id obrigatório em resolveKnowledgeJob.',
        )
      }
      const job = await kl.acquisition.resolveJob(jobId.trim())
      return {
        job_id: job.job_id,
        state: job.state,
        source_id: job.source_id,
        format_hint: job.format_hint,
        reason: job.reason,
      }
    },

    async retryHandoff(need: KnowledgeHandoffNeed): Promise<KnowledgeHandoff> {
      validateNeed(need)
      const upload_id = need.upload_id.trim()
      const existing = accepted.get(upload_id)
      if (existing && existing.accepted) {
        return existing
      }
      return executeHandoff(need, 'knowledge_handoff_retry')
    },

    getPortStatus() {
      return {
        knowledgeServices: true as const,
        wired: true as const,
        handoff: true as const,
        phase: 'PR-DOC-06' as const,
      }
    },
  }
}
