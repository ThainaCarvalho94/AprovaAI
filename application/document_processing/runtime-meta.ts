/**
 * Identidade de fase do Document Processing (PR-DOC2-02).
 *
 * Camada de aplicação fora do Knowledge Layer — capability de adapters.
 * NÃO é runtime do KL. NÃO é Bounded Context novo.
 *
 * Status oficial: `document-processing-boundary`
 *
 * Não altera Foundation / Search / Intelligence / CI / Acquisition /
 * Product Publication / Product Flow / Document Ingestion / Learning Engine.
 */

export const DOCUMENT_PROCESSING_META = {
  module: 'application/document_processing' as const,

  /** Serviço de aplicação — nunca BC / runtime do Knowledge Layer. */
  layer: 'application' as const,

  phase: 'PR-DOC2-02' as const,

  status: 'document-processing-boundary' as const,

  /** Document Resolver materializado (file_ref → DocumentReference). */
  resolver: true as const,

  /** Parser Registry materializado (adapters registrados). */
  registry: true as const,

  /** Parsers reais ainda não wired. */
  parsers: false as const,

  /** Pipeline de processamento estrutural ainda não wired. */
  processing: false as const,

  /** Handoff Foundation ainda não wired. */
  foundation: false as const,

  /** Porta pública Knowledge conhecida (tipo / injeção). */
  knowledgeServices: true as const,

  /** Composition ainda não wired para parse/handoff. */
  wired: false as const,

  publicDoorKnowledge: '@/knowledge_layer' as const,

  foundationRuntime: 'foundation-runtime-complete' as const,

  search: 'search-runtime-complete' as const,

  intelligence: 'intelligence-runtime-complete' as const,

  consumerIntegration: 'consumer-integration-complete' as const,

  acquisition: 'acquisition-runtime-complete' as const,

  productPublication: 'product-publication-runtime-complete' as const,

  productFlow: 'product-flow-complete' as const,

  documentIngestion: 'document-ingestion-runtime-complete' as const,

  learningEngine: false as const,

  ocr: false as const,

  embeddings: false as const,

  llm: false as const,

  ui: false as const,
} as const

export type DocumentProcessingMeta = typeof DOCUMENT_PROCESSING_META
