/**
 * application/document_processing/ports/public-types
 *
 * DTOs estruturais do Document Processing (PR-DOC2-02).
 * Skeleton — sem Aggregates Foundation, sem bytes, sem embeddings.
 */

import type { DocumentProcessingMeta } from '../runtime-meta'

/** Formatos da sprint DOC-02 (G-DOC2-07). */
export const DOCUMENT_FORMATS = [
  'pdf',
  'docx',
  'pptx',
  'txt',
  'md',
  'html',
] as const

export type DocumentFormat = (typeof DOCUMENT_FORMATS)[number]

/** Nomes canônicos dos adapters registrados. */
export const PARSER_ADAPTER_NAMES = [
  'PdfParserAdapter',
  'DocxParserAdapter',
  'PptxParserAdapter',
  'TxtParserAdapter',
  'MarkdownParserAdapter',
  'HtmlParserAdapter',
] as const

export type ParserAdapterName = (typeof PARSER_ADAPTER_NAMES)[number]

/**
 * Referência resolvida a partir de file_ref.
 * Descriptor estrutural — sem bytes / sem path local.
 */
export type DocumentReference = {
  file_ref: string
  format_hint: DocumentFormat | null
  checksum: string | null
  size_bytes: number | null
  /** Descriptor de leitura opaco (nunca path filesystem). */
  resolve_key: string
}

export type StructuredBlockKind =
  | 'paragraph'
  | 'list'
  | 'table_text'
  | 'code'
  | 'quote'
  | 'note'
  | 'other'

export type StructuredSectionKind =
  | 'chapter'
  | 'heading'
  | 'slide'
  | 'region'
  | 'document'

/** Bloco textual estruturado. */
export type StructuredBlock = {
  block_id: string
  section_id: string
  ordinal: number
  kind: StructuredBlockKind
  text: string
}

/** Seção lógica estruturada. */
export type StructuredSection = {
  section_id: string
  ordinal: number
  title: string | null
  kind: StructuredSectionKind
  blocks: StructuredBlock[]
}

/** Metadados de parse (estruturais, não semânticos). */
export type ParserMetadata = {
  adapter: ParserAdapterName | string
  format: DocumentFormat | string
  page_count: number | null
  slide_count: number | null
  char_count: number
  warnings: string[]
  parsed_at: string
}

/** Estrutura consolidada do documento. */
export type DocumentStructure = {
  outline: {
    level: number
    title: string
    section_id: string
  }[]
  section_count: number
  block_count: number
  chunk_candidate_count: number
  normalization: {
    encoding: string
    whitespace: 'normalized'
    heading_strategy: string
  }
}

/**
 * Documento estruturado — saída do pipeline.
 * Em PR-DOC2-02 permanece NOT_WIRED (nenhum parser executado).
 */
export type StructuredDocument = {
  document_key: string
  file_ref: string
  format: DocumentFormat
  title: string | null
  language_hint: string | null
  sections: StructuredSection[]
  structure: DocumentStructure
  metadata: ParserMetadata
}

/** Necessidade de resolução (entrada exclusiva: file_ref). */
export type ResolveDocumentNeed = {
  file_ref: string
  format_hint: DocumentFormat | null
  checksum: string | null
  size_bytes: number | null
}

/** Necessidade de processamento (file_ref → StructuredDocument). */
export type ProcessDocumentNeed = {
  file_ref: string
  format_hint: DocumentFormat | null
  checksum: string | null
  size_bytes: number | null
}

/** Status estrutural da capability. */
export type DocumentProcessingStatusView = {
  status: DocumentProcessingMeta['status']
  phase: DocumentProcessingMeta['phase']
  resolver: boolean
  registry: boolean
  parsers: boolean
  processing: boolean
  foundation: boolean
  wired: boolean
  registered_adapters: readonly ParserAdapterName[]
}

/** Metadata pública da capability. */
export type DocumentProcessingMetadata = DocumentProcessingMeta

/** Contratos públicos — flags de superfície. */
export const DOCUMENT_PROCESSING_CONTRACTS = {
  area: 'ports' as const,
  phase: 'PR-DOC2-02' as const,
  status: 'document-processing-boundary' as const,
  publicPortsOnly: true as const,
  exposesBytes: false as const,
  exposesAggregates: false as const,
  exposesKlInternals: false as const,
  entryFileRefOnly: true as const,
  resolver: true as const,
  registry: true as const,
  parsers: false as const,
  processing: false as const,
} as const
