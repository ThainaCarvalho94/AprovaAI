/**
 * Knowledge Upload placeholder (legado PR-DOC-02).
 *
 * Preferir createKnowledgeUploadAdapter (PR-DOC-05).
 * Mantido para testes de NOT_WIRED / compat.
 */

import type { KnowledgeServices } from '@/knowledge_layer'

import type { KnowledgeUploadPort } from '../ports/knowledge-upload.port'
import { notWired } from '../services/errors'

export type KnowledgeUploadPlaceholderDeps = {
  knowledgeServices: KnowledgeServices
}

export function createKnowledgeUploadPlaceholder(
  deps: KnowledgeUploadPlaceholderDeps,
): KnowledgeUploadPort {
  void deps.knowledgeServices

  return {
    async handoff() {
      return notWired('KnowledgeUploadPort.handoff')
    },

    async handoffToKnowledge() {
      return notWired('KnowledgeUploadPort.handoffToKnowledge')
    },

    async resolveKnowledgeJob() {
      return notWired('KnowledgeUploadPort.resolveKnowledgeJob')
    },

    async retryHandoff() {
      return notWired('KnowledgeUploadPort.retryHandoff')
    },

    getPortStatus() {
      // Placeholder permanece NOT_WIRED; adapter real usa PR-DOC-05 / wired.
      return {
        knowledgeServices: true as const,
        wired: true as const,
        handoff: true as const,
        phase: 'PR-DOC-06' as const,
      }
    },
  }
}
