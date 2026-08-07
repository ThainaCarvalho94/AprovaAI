/**
 * application/document_processing — Document Processing (PR-DOC2-02 · document-processing-boundary).
 *
 * Camada de aplicação fora do Knowledge Layer.
 * Capability de adapters: file_ref → Resolver → Registry → Adapter → StructuredDocument.
 *
 * NÃO é runtime do KL. NÃO é Bounded Context novo.
 * Nunca importa: knowledge_layer/acquisition/** · product_publication/** ·
 * core/ · processing/ · search/ · intelligence/ · create*Runtime internos.
 *
 * Porta Knowledge: exclusivamente `@/knowledge_layer` (tipo / injeção).
 * Adapters registrados · parse NOT_WIRED · sem OCR · sem UI · sem IA.
 */

import { DOCUMENT_PROCESSING_META } from './runtime-meta'

/** Identidade do Document Processing — superfície de módulo (aplicação). */
export const DOCUMENT_PROCESSING = {
  ...DOCUMENT_PROCESSING_META,
  sprint: 2 as const,
  pr: 'PR-DOC2-02' as const,
} as const

export type DocumentProcessingIdentity = typeof DOCUMENT_PROCESSING

export { DOCUMENT_PROCESSING_META } from './runtime-meta'
export type { DocumentProcessingMeta } from './runtime-meta'

export { createDocumentProcessing } from './factories'
export type {
  DocumentProcessingComposition,
  DocumentProcessingDeps,
} from './factories/create-document-processing'
export { DOCUMENT_PROCESSING_FACTORIES } from './factories'

export {
  createDocumentProcessingService,
  createDocumentResolverService,
  createParserRegistryService,
  DocumentProcessingError,
  notWired,
  DOCUMENT_PROCESSING_SERVICES,
} from './services'

export type {
  DocumentProcessingErrorCode,
  DocumentProcessingServiceDeps,
} from './services'

export type {
  DocumentFormat,
  DocumentParserAdapterPort,
  DocumentProcessingMetadata,
  DocumentProcessingPort,
  DocumentProcessingStatusView,
  DocumentReference,
  DocumentResolverPort,
  DocumentStructure,
  KnowledgeDocumentHandoffNeed,
  KnowledgeDocumentHandoffView,
  KnowledgeDocumentPort,
  ParserAdapterName,
  ParserMetadata,
  ParserRegistryPort,
  ProcessDocumentNeed,
  ResolveDocumentNeed,
  StructuredBlock,
  StructuredBlockKind,
  StructuredDocument,
  StructuredSection,
  StructuredSectionKind,
} from './ports'

export {
  DOCUMENT_FORMATS,
  DOCUMENT_PROCESSING_CONTRACTS,
  FILE_REF_PATTERN,
  FILE_REF_PREFIX,
  FILE_REF_SCHEME,
  PARSER_ADAPTER_NAMES,
  assertOpaqueFileRef,
  isCanonicalFileRef,
} from './ports'

export { DOCUMENT_PROCESSING_TYPES } from './types'
export {
  createAllParserAdapters,
  createDocxParserAdapter,
  createHtmlParserAdapter,
  createKnowledgeDocumentPlaceholder,
  createMarkdownParserAdapter,
  createPdfParserAdapter,
  createPptxParserAdapter,
  createTxtParserAdapter,
  DOCUMENT_PROCESSING_INTERNAL,
} from './internal'
export type { KnowledgeDocumentPlaceholderDeps } from './internal'
