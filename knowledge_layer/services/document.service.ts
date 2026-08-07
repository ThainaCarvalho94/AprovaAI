/**
 * knowledge_layer/services/document.service — DocumentService (PR-KL-06).
 *
 * Orquestra consultas públicas sobre Document (get/resolve por id).
 * Get/resolve NÃO é Search (KL-SR-01 §9.3) — Search vive em SearchService.
 * Sem SQL. Sem Aggregates exportados. Sem regras novas.
 */

import type { DocumentServicePort } from '../ports/document.port'
import type { KlDocumentRef, KlDocumentView, KlVersionRef } from '../ports/public-types'
import { notWired } from './errors'

export function createDocumentService(): DocumentServicePort {
  return {
    async getById(_documentId: string): Promise<KlDocumentView | null> {
      return notWired('DocumentService.getById')
    },

    resolveCurrent(document: KlDocumentView): KlVersionRef | null {
      if (!document.current_version_id) return null
      return {
        version_id: document.current_version_id,
        document_id: document.document_id,
      }
    },

    async listByWorkspace(
      _workspaceId: string,
    ): Promise<readonly KlDocumentView[]> {
      return notWired('DocumentService.listByWorkspace')
    },

    toRef(documentId: string, workspaceId: string): KlDocumentRef {
      return { document_id: documentId, workspace_id: workspaceId }
    },
  }
}
