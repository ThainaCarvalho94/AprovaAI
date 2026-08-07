/**
 * Helper estrutural para adapters NOT_WIRED (PR-DOC2-02).
 *
 * Sem bibliotecas PDF/DOCX/OCR. Sem parse real.
 */

import type { DocumentParserAdapterPort } from '../ports/document-parser-adapter.port'
import type {
  DocumentFormat,
  DocumentReference,
  ParserAdapterName,
  ParserMetadata,
  StructuredDocument,
} from '../ports/public-types'
import { notWired } from '../services/errors'

export type ParserAdapterSpec = {
  name: ParserAdapterName
  format: DocumentFormat
}

export function createNotWiredParserAdapter(
  spec: ParserAdapterSpec,
): DocumentParserAdapterPort {
  const { name, format } = spec

  return {
    name,
    format,

    supports(candidate: DocumentFormat | string): boolean {
      return candidate === format
    },

    async parse(_reference: DocumentReference): Promise<StructuredDocument> {
      return notWired(`${name}.parse`)
    },

    metadata(): ParserMetadata {
      return {
        adapter: name,
        format,
        page_count: null,
        slide_count: null,
        char_count: 0,
        warnings: [
          'NOT_WIRED — adapter registrado sem implementação de parse (PR-DOC2-02)',
        ],
        parsed_at: new Date(0).toISOString(),
      }
    },
  }
}
