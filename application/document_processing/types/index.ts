/**
 * application/document_processing/types — tipos públicos (PR-DOC2-02).
 *
 * Reexport estrutural dos DTOs de ports.
 * Sem Aggregates, Repositories, entidades KL, SQL, bytes.
 */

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
} from '../ports/public-types'

export {
  DOCUMENT_FORMATS,
  PARSER_ADAPTER_NAMES,
} from '../ports/public-types'

export type {
  KnowledgeDocumentHandoffNeed,
  KnowledgeDocumentHandoffView,
} from '../ports/knowledge-document.port'

export const DOCUMENT_PROCESSING_TYPES = {
  area: 'types' as const,
  phase: 'PR-DOC2-02' as const,
  status: 'document-processing-boundary' as const,
  exposesAggregates: false as const,
  exposesRepositories: false as const,
  exposesBytes: false as const,
  exposesKlInternals: false as const,
  contractsOnly: true as const,
  resolver: true as const,
  registry: true as const,
  parsers: false as const,
  processing: false as const,
} as const
