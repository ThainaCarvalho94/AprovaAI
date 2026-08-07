/**
 * DocumentProcessingPort — fachada da capability (PR-DOC2-02).
 *
 * Fluxo: file_ref → Resolver → Registry → Adapter → StructuredDocument.
 * Parse / processamento permanecem NOT_WIRED nesta PR.
 */

import type {
  DocumentProcessingMetadata,
  DocumentProcessingStatusView,
  DocumentReference,
  ProcessDocumentNeed,
  ResolveDocumentNeed,
  StructuredDocument,
} from './public-types'

export type DocumentProcessingPort = {
  /** Metadata de boundary. */
  getMetadata(): DocumentProcessingMetadata

  /** Status estrutural (resolver / registry / parsers / processing). */
  getStatus(): DocumentProcessingStatusView

  /**
   * Resolve file_ref → DocumentReference (estrutural).
   * Sem bytes · sem parse.
   */
  resolve(need: ResolveDocumentNeed): Promise<DocumentReference>

  /**
   * Processa file_ref → StructuredDocument.
   * PR-DOC2-02: resolve + lookup registry; parse NOT_WIRED.
   */
  process(need: ProcessDocumentNeed): Promise<StructuredDocument>
}
