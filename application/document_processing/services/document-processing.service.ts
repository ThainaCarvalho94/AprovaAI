/**
 * DocumentProcessingService — fachada da capability (PR-DOC2-02).
 *
 * Fluxo: file_ref → Resolver → Registry → Adapter → StructuredDocument.
 * Parse permanece NOT_WIRED (adapters registrados, não executados).
 */

import type { DocumentProcessingPort } from '../ports/document-processing.port'
import type { DocumentResolverPort } from '../ports/document-resolver.port'
import type { ParserRegistryPort } from '../ports/parser-registry.port'
import type {
  DocumentFormat,
  DocumentProcessingMetadata,
  DocumentProcessingStatusView,
  DocumentReference,
  ProcessDocumentNeed,
  ResolveDocumentNeed,
  StructuredDocument,
} from '../ports/public-types'
import { DOCUMENT_FORMATS } from '../ports/public-types'
import { DOCUMENT_PROCESSING_META } from '../runtime-meta'
import { DocumentProcessingError } from './errors'

export type DocumentProcessingServiceDeps = {
  resolver: DocumentResolverPort
  registry: ParserRegistryPort
}

function inferFormat(
  hint: DocumentFormat | null,
): DocumentFormat | null {
  if (hint && (DOCUMENT_FORMATS as readonly string[]).includes(hint)) {
    return hint
  }
  return null
}

export function createDocumentProcessingService(
  deps: DocumentProcessingServiceDeps,
): DocumentProcessingPort {
  const { resolver, registry } = deps

  return {
    getMetadata(): DocumentProcessingMetadata {
      return DOCUMENT_PROCESSING_META
    },

    getStatus(): DocumentProcessingStatusView {
      return {
        status: DOCUMENT_PROCESSING_META.status,
        phase: DOCUMENT_PROCESSING_META.phase,
        resolver: DOCUMENT_PROCESSING_META.resolver,
        registry: DOCUMENT_PROCESSING_META.registry,
        parsers: DOCUMENT_PROCESSING_META.parsers,
        processing: DOCUMENT_PROCESSING_META.processing,
        foundation: DOCUMENT_PROCESSING_META.foundation,
        wired: DOCUMENT_PROCESSING_META.wired,
        registered_adapters: registry.registeredNames(),
      }
    },

    async resolve(need: ResolveDocumentNeed): Promise<DocumentReference> {
      return resolver.resolve(need)
    },

    async process(need: ProcessDocumentNeed): Promise<StructuredDocument> {
      const reference = await resolver.resolve({
        file_ref: need.file_ref,
        format_hint: need.format_hint,
        checksum: need.checksum,
        size_bytes: need.size_bytes,
      })

      const format = inferFormat(reference.format_hint)
      if (!format) {
        throw new DocumentProcessingError(
          'UNSUPPORTED_FORMAT',
          'Document Processing: format_hint obrigatório para selecionar adapter (PR-DOC2-02).',
        )
      }

      const adapter = registry.resolve(format)
      if (!adapter) {
        throw new DocumentProcessingError(
          'NOT_FOUND',
          `Document Processing: nenhum adapter registrado para formato '${format}'.`,
        )
      }

      // Adapter registrado — parse permanece NOT_WIRED nesta PR.
      return adapter.parse(reference)
    },
  }
}
