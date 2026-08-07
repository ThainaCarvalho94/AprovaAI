/**
 * Identidade de fase do Acquisition Runtime (PR-KA-09).
 *
 * Final Cleanup & Docs Sync — encerramento oficial do Acquisition Runtime.
 * Sem mudança funcional. Runtime permanece encapsulado atrás de
 * `@/knowledge_layer`.
 *
 * Status oficial: `acquisition-runtime-complete`.
 * Não altera Foundation Runtime (`foundation-runtime-complete`).
 * Não altera Search Runtime (`search-runtime-complete`).
 * Não altera Intelligence Runtime (`intelligence-runtime-complete`).
 * Não altera Consumer Integration (`consumer-integration-complete`).
 */
export const ACQUISITION_RUNTIME_META = {
  module: 'knowledge_layer/acquisition' as const,
  boundedContext: 'acquisition' as const,
  phase: 'PR-KA-09' as const,
  status: 'acquisition-runtime-complete' as const,
  /** Thin ports públicos via Knowledge Services (PR-KA-07). */
  knowledgeServices: true as const,
  /** Superfície pública = `@/knowledge_layer` apenas. */
  publicApi: true as const,
  /** AcquisitionService + Source + Validation + Normalization + Extraction + PubPrep. */
  wired: true as const,
  /** Lifecycle do Acquisition Job ativo. */
  acquisitionJob: true as const,
  /** Canais estruturais registrados (sem upload físico). */
  channels: ['manual', 'drag_drop', 'batch', 'connector'] as const,
  /** Upload físico / I/O — fora de escopo. */
  upload: false as const,
  /** OCR / parsers inteligentes — fora de escopo. */
  ocr: false as const,
  /** Validation Runtime — wired (PR-KA-03). */
  validation: true as const,
  /** Normalization Runtime — wired (PR-KA-04). */
  normalization: true as const,
  /** Extraction Runtime — wired (PR-KA-05). */
  extraction: true as const,
  /** Processing Runtime completo (Freeze/cutover) — sprint posterior. */
  processing: false as const,
  /** Publication Preparation Runtime — wired (PR-KA-06). */
  publicationPreparation: true as const,
  /** Publication de produto — Sprint 4 (separada de Acquire). */
  publication: false as const,
  /** DDL / migrations — proibido nesta PR. */
  persistence: false as const,
  foundation: 'foundation-runtime-complete' as const,
  search: 'search-runtime-complete' as const,
  intelligence: 'intelligence-runtime-complete' as const,
  consumerIntegration: 'consumer-integration-complete' as const,
  /** Learning Engine / Mentor — Acquisition nunca os orquestra. */
  learningEngine: false as const,
  mentorAi: false as const,
} as const

export type AcquisitionRuntimeMeta = typeof ACQUISITION_RUNTIME_META
