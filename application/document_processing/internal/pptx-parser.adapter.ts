/**
 * PptxParserAdapter — registrado, NOT_WIRED (PR-DOC2-02).
 * Sem biblioteca PPTX.
 */

import type { DocumentParserAdapterPort } from '../ports/document-parser-adapter.port'
import { createNotWiredParserAdapter } from './create-parser-adapter'

export function createPptxParserAdapter(): DocumentParserAdapterPort {
  return createNotWiredParserAdapter({
    name: 'PptxParserAdapter',
    format: 'pptx',
  })
}
