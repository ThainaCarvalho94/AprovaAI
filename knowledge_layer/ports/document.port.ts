/**
 * knowledge_layer/ports/document.port — contrato público DocumentService.
 */

import type { KlDocumentRef, KlDocumentView, KlVersionRef } from './public-types'

export type DocumentServicePort = {
  /** Consulta documento por identidade. Persistência: wiring futuro. */
  getById(documentId: string): Promise<KlDocumentView | null>

  /**
   * Resolve a current version a partir de uma visão pública já obtida.
   * Não interpreta “current” abstrato em Citations.
   */
  resolveCurrent(document: KlDocumentView): KlVersionRef | null

  /** Lista documentos de um workspace (scaffold — sem I/O). */
  listByWorkspace(workspaceId: string): Promise<readonly KlDocumentView[]>

  /** Referência mínima a partir de id (sem carregar Aggregate). */
  toRef(documentId: string, workspaceId: string): KlDocumentRef
}
