/**
 * application/document_processing/ports — contratos públicos (PR-DOC2-02).
 *
 * Sem services/factories/internal.
 */

export type { DocumentProcessingPort } from './document-processing.port'
export type { DocumentResolverPort } from './document-resolver.port'
export type { DocumentParserAdapterPort } from './document-parser-adapter.port'
export type { ParserRegistryPort } from './parser-registry.port'
export type {
  KnowledgeDocumentPort,
  KnowledgeDocumentHandoffNeed,
  KnowledgeDocumentHandoffView,
} from './knowledge-document.port'

export type {
  DocumentFormat,
  DocumentProcessingMetadata,
  DocumentProcessingStatusView,
  DocumentReference,
  DocumentStructure,
  ParserAdapterName,
  ParserMetadata,
  ProcessDocumentNeed,
  ResolveDocumentNeed,
  StructuredBlock,
  StructuredBlockKind,
  StructuredDocument,
  StructuredSection,
  StructuredSectionKind,
} from './public-types'

export {
  DOCUMENT_FORMATS,
  DOCUMENT_PROCESSING_CONTRACTS,
  PARSER_ADAPTER_NAMES,
} from './public-types'

export {
  FILE_REF_PATTERN,
  FILE_REF_PREFIX,
  FILE_REF_SCHEME,
  assertOpaqueFileRef,
  isCanonicalFileRef,
} from './file-ref'
