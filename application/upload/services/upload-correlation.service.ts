/**
 * UploadCorrelationService — correlação operacional (PR-DOC-05).
 *
 * upload_id → file_ref → import_id → acquisition_job_id → source_id → document_id
 * Histórico append-only. Sem I/O. Sem mutar Knowledge.
 */

import type { UploadCorrelationPort } from '../ports/upload-correlation.port'
import type {
  KnowledgeCorrelation,
  KnowledgeCorrelationEntry,
  KnowledgeCorrelationInput,
  UploadCorrelation,
} from '../ports/public-types'

function nowIso(): string {
  return new Date().toISOString()
}

function emptyCorrelation(uploadId: string): KnowledgeCorrelation {
  return {
    upload_id: uploadId,
    file_ref: null,
    import_id: null,
    acquisition_job_id: null,
    source_id: null,
    document_id: null,
    checksum: null,
    size_bytes: null,
    correlated_at: null,
    history: [],
  }
}

function toLegacy(correlation: KnowledgeCorrelation): UploadCorrelation {
  return {
    upload_id: correlation.upload_id,
    file_ref: correlation.file_ref,
    import_ref: correlation.import_id,
    acquisition_job_ref: correlation.acquisition_job_id,
    checksum: correlation.checksum,
    size_bytes: correlation.size_bytes,
    correlated_at: correlation.correlated_at,
  }
}

export function createUploadCorrelationService(): UploadCorrelationPort {
  const store = new Map<string, KnowledgeCorrelation>()

  async function getCorrelation(
    uploadId: string,
  ): Promise<KnowledgeCorrelation> {
    if (!uploadId || uploadId.trim() === '') {
      return emptyCorrelation('')
    }
    const id = uploadId.trim()
    return store.get(id) ?? emptyCorrelation(id)
  }

  return {
    getCorrelation,

    async resolveCorrelation(uploadId: string): Promise<KnowledgeCorrelation> {
      return getCorrelation(uploadId)
    },

    async correlate(
      input: KnowledgeCorrelationInput,
    ): Promise<KnowledgeCorrelation> {
      if (!input.upload_id || input.upload_id.trim() === '') {
        return emptyCorrelation('')
      }

      const id = input.upload_id.trim()
      const current = store.get(id) ?? emptyCorrelation(id)
      const at = nowIso()

      const entry: KnowledgeCorrelationEntry = {
        event: input.event,
        at,
        upload_id: id,
        file_ref: input.file_ref,
        import_id: input.import_id,
        acquisition_job_id: input.acquisition_job_id,
        source_id: input.source_id,
        document_id: input.document_id,
        reason: input.reason,
      }

      const next: KnowledgeCorrelation = {
        upload_id: id,
        file_ref: input.file_ref ?? current.file_ref,
        import_id: input.import_id ?? current.import_id,
        acquisition_job_id:
          input.acquisition_job_id ?? current.acquisition_job_id,
        source_id: input.source_id ?? current.source_id,
        document_id: input.document_id ?? current.document_id,
        checksum: input.checksum ?? current.checksum,
        size_bytes: input.size_bytes ?? current.size_bytes,
        correlated_at: at,
        history: [...current.history, entry],
      }

      store.set(id, next)
      return next
    },

    toLegacyView(correlation: KnowledgeCorrelation): UploadCorrelation {
      return toLegacy(correlation)
    },

    getPortStatus() {
      return {
        correlation: true as const,
        wired: true as const,
        handoff: true as const,
        phase: 'PR-DOC-06' as const,
      }
    },
  }
}
