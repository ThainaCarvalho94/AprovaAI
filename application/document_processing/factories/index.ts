/**
 * application/document_processing/factories — composição-only (PR-DOC2-02).
 */

export { createDocumentProcessing } from './create-document-processing'
export type {
  DocumentProcessingComposition,
  DocumentProcessingDeps,
} from './create-document-processing'

export const DOCUMENT_PROCESSING_FACTORIES = {
  area: 'factories' as const,
  phase: 'PR-DOC2-02' as const,
  status: 'document-processing-boundary' as const,
  composesOnly: true as const,
  wired: false as const,
  resolver: true as const,
  registry: true as const,
  parsers: false as const,
  processing: false as const,
  knowledgeServices: true as const,
  parserRegistry: true as const,
  noKlInternals: true as const,
} as const
