/**
 * application/document_processing/factories — createDocumentProcessing (PR-DOC2-02).
 *
 * Recebe KnowledgeServices + ParserRegistry.
 * Compõe Resolver + Processing façade + KnowledgeDocument placeholder.
 * Sem create*Runtime internos. Sem parsing real.
 */

import type { KnowledgeServices } from '@/knowledge_layer'

import { createKnowledgeDocumentPlaceholder } from '../internal/knowledge-document.placeholder'
import type { DocumentProcessingPort } from '../ports/document-processing.port'
import type { DocumentResolverPort } from '../ports/document-resolver.port'
import type { KnowledgeDocumentPort } from '../ports/knowledge-document.port'
import type { ParserRegistryPort } from '../ports/parser-registry.port'
import {
  createDocumentProcessingService,
  createDocumentResolverService,
} from '../services'

/**
 * Dependências obrigatórias — contratos públicos / registry injetado.
 * knowledgeServices: porta pública `@/knowledge_layer` (reservada para handoff).
 * parserRegistry: adapters já registrados (NOT_WIRED).
 */

export type DocumentProcessingDeps = {
  knowledgeServices: KnowledgeServices
  parserRegistry: ParserRegistryPort
}

/** Bundle de composição do Document Processing. */
export type DocumentProcessingComposition = {
  processing: DocumentProcessingPort
  resolver: DocumentResolverPort
  registry: ParserRegistryPort
  knowledgeDocument: KnowledgeDocumentPort
  /** Referência tipada — handoff futuro; não usado em PR-DOC2-02. */
  knowledgeServices: KnowledgeServices
}

/**
 * Factory: compõe Document Processing boundary.
 * Não instancia runtimes KL. Não executa parsers.
 * Knowledge exclusivamente via `@/knowledge_layer`.
 */
export function createDocumentProcessing(
  deps: DocumentProcessingDeps,
): DocumentProcessingComposition {
  const { knowledgeServices, parserRegistry } = deps

  const resolver = createDocumentResolverService()
  const processing = createDocumentProcessingService({
    resolver,
    registry: parserRegistry,
  })
  // knowledgeServices reservado para handoff Foundation (PR-DOC2-06).
  const knowledgeDocument = createKnowledgeDocumentPlaceholder()

  return {
    processing,
    resolver,
    registry: parserRegistry,
    knowledgeDocument,
    knowledgeServices,
  }
}
