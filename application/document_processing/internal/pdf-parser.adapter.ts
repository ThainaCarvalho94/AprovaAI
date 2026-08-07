/**
 * PdfParserAdapter — registrado, NOT_WIRED (PR-DOC2-02).
 * Sem biblioteca PDF. Sem OCR.
 */

import type { DocumentParserAdapterPort } from '../ports/document-parser-adapter.port'
import { createNotWiredParserAdapter } from './create-parser-adapter'

export function createPdfParserAdapter(): DocumentParserAdapterPort {
  return createNotWiredParserAdapter({
    name: 'PdfParserAdapter',
    format: 'pdf',
  })
}
