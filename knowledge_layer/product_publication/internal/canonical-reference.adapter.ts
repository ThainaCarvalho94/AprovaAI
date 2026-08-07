/**
 * knowledge_layer/product_publication/internal/canonical-reference.adapter
 *
 * Thin adapter: Knowledge Services · versions (PR-PUB-08).
 * Resolve referências canônicas em leitura — nunca cria Version / Document / Chunk.
 * Sem Search / Intelligence / Acquisition internals / Acquisition Runtime.
 */

import {
  createKnowledgeServices,
  type KnowledgeServices,
} from '@/knowledge_layer'

import type { CanonicalReferencePort } from '../ports/canonical-reference.port'

export type CanonicalReferenceAdapterDeps = {
  /** Opcional — permite injeção em testes; default = createKnowledgeServices(). */
  knowledgeServices?: KnowledgeServices
}

/**
 * Adapter thin: resolve KS.versions com superfície mínima de leitura.
 */
export function createCanonicalReferenceAdapter(
  deps: CanonicalReferenceAdapterDeps = {},
): CanonicalReferencePort {
  const ks = deps.knowledgeServices ?? createKnowledgeServices()
  return {
    getById: (versionId) => ks.versions.getById(versionId),
    getHistory: (documentId) => ks.versions.getHistory(documentId),
    getCurrentForDocument: (documentId) =>
      ks.versions.getCurrentForDocument(documentId),
    isReady: (publicationState) => ks.versions.isReady(publicationState),
  }
}
