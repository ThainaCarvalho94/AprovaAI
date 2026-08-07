/**
 * MarkdownParserAdapter — registrado, NOT_WIRED (PR-DOC2-02).
 * Parse real em PR-DOC2-03.
 */

import type { DocumentParserAdapterPort } from '../ports/document-parser-adapter.port'
import { createNotWiredParserAdapter } from './create-parser-adapter'

export function createMarkdownParserAdapter(): DocumentParserAdapterPort {
  return createNotWiredParserAdapter({
    name: 'MarkdownParserAdapter',
    format: 'md',
  })
}
