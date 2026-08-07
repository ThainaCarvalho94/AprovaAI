/**
 * application/document_processing/services — orquestração estrutural (PR-DOC2-02).
 *
 * Resolver + Registry + Processing façade. Sem parsing real.
 */

export { DocumentProcessingError, notWired } from './errors'
export type { DocumentProcessingErrorCode } from './errors'

export { createDocumentResolverService } from './document-resolver.service'
export { createParserRegistryService } from './parser-registry.service'
export { createDocumentProcessingService } from './document-processing.service'
export type { DocumentProcessingServiceDeps } from './document-processing.service'

export const DOCUMENT_PROCESSING_SERVICES = {
  area: 'services' as const,
  phase: 'PR-DOC2-02' as const,
  status: 'document-processing-boundary' as const,
  orchestratesOnly: true as const,
  resolver: true as const,
  registry: true as const,
  processing: false as const,
  parsers: false as const,
  documentProcessingService: true as const,
  documentResolverService: true as const,
  parserRegistryService: true as const,
  placeholders: true as const,
  wired: false as const,
} as const
