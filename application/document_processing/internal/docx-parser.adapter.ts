/**
 * DocxParserAdapter — registrado, NOT_WIRED (PR-DOC2-02).
 * Sem biblioteca DOCX.
 */

import type { DocumentParserAdapterPort } from '../ports/document-parser-adapter.port'
import { createNotWiredParserAdapter } from './create-parser-adapter'

export function createDocxParserAdapter(): DocumentParserAdapterPort {
  return createNotWiredParserAdapter({
    name: 'DocxParserAdapter',
    format: 'docx',
  })
}
