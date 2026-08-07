/**
 * KnowledgeDocumentPort — superfície de handoff KS (PR-DOC2-02).
 *
 * Placeholder estrutural. Handoff Foundation permanece NOT_WIRED.
 * Consome exclusivamente `@/knowledge_layer` quando wired (PR-DOC2-06).
 */

import type { StructuredDocument } from './public-types'

/** Necessidade de handoff estrutural → portas públicas KS. */
export type KnowledgeDocumentHandoffNeed = {
  structured: StructuredDocument
  correlation_ref: string | null
}

/** Visão estrutural de handoff (ainda não wired). */
export type KnowledgeDocumentHandoffView = {
  accepted: boolean
  document_key: string
  file_ref: string
}

export type KnowledgeDocumentPort = {
  /**
   * Entrega StructuredDocument às portas públicas KS / Foundation.
   * PR-DOC2-02: NOT_WIRED.
   */
  handoff(
    need: KnowledgeDocumentHandoffNeed,
  ): Promise<KnowledgeDocumentHandoffView>

  getStatus(): {
    wired: boolean
    foundation: boolean
    phase: 'PR-DOC2-02'
  }
}
