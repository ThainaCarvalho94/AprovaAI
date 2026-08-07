/**
 * application/document_processing/internal — adapters / placeholders (PR-DOC2-02).
 *
 * Seis adapters registrados, todos NOT_WIRED.
 * Sem bibliotecas PDF/DOCX/OCR. Sem SQL. Sem cliente Storage.
 */

import { createDocxParserAdapter } from './docx-parser.adapter'
import { createHtmlParserAdapter } from './html-parser.adapter'
import { createMarkdownParserAdapter } from './markdown-parser.adapter'
import { createPdfParserAdapter } from './pdf-parser.adapter'
import { createPptxParserAdapter } from './pptx-parser.adapter'
import { createTxtParserAdapter } from './txt-parser.adapter'

export { createPdfParserAdapter } from './pdf-parser.adapter'
export { createDocxParserAdapter } from './docx-parser.adapter'
export { createPptxParserAdapter } from './pptx-parser.adapter'
export { createTxtParserAdapter } from './txt-parser.adapter'
export { createMarkdownParserAdapter } from './markdown-parser.adapter'
export { createHtmlParserAdapter } from './html-parser.adapter'
export { createNotWiredParserAdapter } from './create-parser-adapter'
export type { ParserAdapterSpec } from './create-parser-adapter'
export { createKnowledgeDocumentPlaceholder } from './knowledge-document.placeholder'
export type { KnowledgeDocumentPlaceholderDeps } from './knowledge-document.placeholder'

/** Cria os 6 adapters da sprint (todos NOT_WIRED). */
export function createAllParserAdapters() {
  return [
    createPdfParserAdapter(),
    createDocxParserAdapter(),
    createPptxParserAdapter(),
    createTxtParserAdapter(),
    createMarkdownParserAdapter(),
    createHtmlParserAdapter(),
  ] as const
}

export const DOCUMENT_PROCESSING_INTERNAL = {
  area: 'internal' as const,
  phase: 'PR-DOC2-02' as const,
  status: 'document-processing-boundary' as const,
  wired: false as const,
  reserved: true as const,
  pdfParserAdapter: true as const,
  docxParserAdapter: true as const,
  pptxParserAdapter: true as const,
  txtParserAdapter: true as const,
  markdownParserAdapter: true as const,
  htmlParserAdapter: true as const,
  knowledgeDocumentPlaceholder: true as const,
  parsersWired: false as const,
  persistence: false as const,
  sql: false as const,
  ocr: false as const,
  bytesTransfer: false as const,
} as const
