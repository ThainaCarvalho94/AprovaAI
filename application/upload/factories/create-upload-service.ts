/**
 * application/upload/factories — createUploadService (PR-DOC-05).
 *
 * Recebe SupabaseStorageAdapter (StorageAdapterPort) + KnowledgeServices.
 * Sem dependências internas do Knowledge Layer.
 * Lifecycle + file_ref + handoff KS · sem transferência de bytes.
 */

import type { KnowledgeServices } from '@/knowledge_layer'

import { createKnowledgeUploadAdapter } from '../internal/knowledge-upload.adapter'
import type { StorageAdapterPort } from '../ports/storage-adapter.port'
import type { KnowledgeUploadPort } from '../ports/knowledge-upload.port'
import type { UploadCorrelationPort } from '../ports/upload-correlation.port'
import type { UploadServicePort } from '../ports/upload-service.port'
import {
  createUploadApplicationService,
  createUploadCorrelationService,
  createUploadValidationService,
  type UploadValidationService,
} from '../services'

/**
 * Dependências obrigatórias — apenas contratos públicos / adapters injetados.
 * storageAdapter: preferir createSupabaseStorageAdapter().
 * Sem create*Runtime internos. Sem acquisition/**.
 */

export type UploadServiceDeps = {
  storageAdapter: StorageAdapterPort
  knowledgeServices: KnowledgeServices
}

/** Bundle de composição do Upload Service. */
export type UploadServiceComposition = {
  upload: UploadServicePort
  validation: UploadValidationService
  correlation: UploadCorrelationPort
  storageAdapter: StorageAdapterPort
  knowledgeUpload: KnowledgeUploadPort
}

/**
 * Factory: compõe o Upload Service com Storage + lifecycle + handoff KS.
 * Não instancia runtimes KL. Não transfere bytes.
 * Handoff exclusivamente via `@/knowledge_layer`.
 */
export function createUploadService(
  deps: UploadServiceDeps,
): UploadServiceComposition {
  const { storageAdapter, knowledgeServices } = deps

  const correlation = createUploadCorrelationService()
  const knowledgeUpload = createKnowledgeUploadAdapter({
    knowledgeServices,
    correlation,
  })
  const validation = createUploadValidationService()
  const upload = createUploadApplicationService({
    storageAdapter,
    knowledgeUpload,
    correlation,
    validation,
  })

  return {
    upload,
    validation,
    correlation,
    storageAdapter,
    knowledgeUpload,
  }
}
