/**
 * KnowledgeDocumentPort placeholder (PR-DOC2-02).
 *
 * Handoff Foundation permanece NOT_WIRED até PR-DOC2-06.
 * Nunca importa internals do Knowledge Layer.
 */

import type {
  KnowledgeDocumentHandoffNeed,
  KnowledgeDocumentHandoffView,
  KnowledgeDocumentPort,
} from '../ports/knowledge-document.port'
import { notWired } from '../services/errors'

export type KnowledgeDocumentPlaceholderDeps = {
  /** Reservado — wiring futuro via KnowledgeServices público. */
  reserved?: true
}

export function createKnowledgeDocumentPlaceholder(
  _deps: KnowledgeDocumentPlaceholderDeps = {},
): KnowledgeDocumentPort {
  return {
    async handoff(
      _need: KnowledgeDocumentHandoffNeed,
    ): Promise<KnowledgeDocumentHandoffView> {
      return notWired('KnowledgeDocumentPort.handoff')
    },

    getStatus() {
      return {
        wired: false,
        foundation: false,
        phase: 'PR-DOC2-02' as const,
      }
    },
  }
}
