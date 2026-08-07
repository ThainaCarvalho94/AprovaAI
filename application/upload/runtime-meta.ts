/**
 * Identidade de fase do Upload Service (PR-DOC-06).
 *
 * Camada de aplicação fora do Knowledge Layer — orquestra uploads + handoff KS.
 * NÃO é runtime do KL. NÃO é Bounded Context novo.
 *
 * Status oficial: `document-ingestion-runtime-complete`
 * Epic DOC-01 encerrado em runtime (boundary → storage → lifecycle → handoff).
 *
 * Não altera Foundation / Search / Intelligence / CI / Acquisition /
 * Product Publication / Product Flow / Learning Engine / Knowledge Layer.
 */

export const UPLOAD_SERVICE_META = {
  module: 'application/upload' as const,

  /** Serviço de aplicação — nunca BC / runtime do Knowledge Layer. */
  layer: 'application' as const,

  phase: 'PR-DOC-06' as const,

  status: 'document-ingestion-runtime-complete' as const,

  /** Porta pública Knowledge conhecida (tipo / injeção). */
  knowledgeServices: true as const,

  /** Handoff KS wired via APIs públicas. */
  handoff: true as const,

  /** Correlação operacional upload_id ↔ Import ↔ Acquisition. */
  correlation: true as const,

  /** Storage provisionado (bucket + adapter · sem bytes). */
  storage: true as const,

  /** Lifecycle de upload estrutural (sem transferência de bytes). */
  upload: true as const,

  /** Emissão de file_ref canônico imutável. */
  fileReference: true as const,

  ui: false as const,

  /** Handoff KS wired (PR-DOC-05 · preservado). */
  wired: true as const,

  publicDoorKnowledge: '@/knowledge_layer' as const,

  foundation: 'foundation-runtime-complete' as const,

  search: 'search-runtime-complete' as const,

  intelligence: 'intelligence-runtime-complete' as const,

  consumerIntegration: 'consumer-integration-complete' as const,

  acquisition: 'acquisition-runtime-complete' as const,

  productPublication: 'product-publication-runtime-complete' as const,

  productFlow: 'product-flow-complete' as const,

  learningEngine: false as const,

  ocr: false as const,

  processing: false as const,

  migrations: true as const,

  buckets: true as const,

  /** Nenhum byte transferido nesta fase. */
  bytesTransfer: false as const,
} as const

export type UploadServiceMeta = typeof UPLOAD_SERVICE_META
