/**
 * knowledge_layer/product_flow/internal — projeção / contratos estruturais (PR-USER-08).
 *
 * Sem adapters de runtime. Sem stores. Sem SQL. Sem upload.
 * Catálogo/projeção/eventos/refresh vivem em services (públicos à composição).
 * Applications NÃO importam este diretório (Boundary Freeze).
 */

export const KL_PRODUCT_FLOW_INTERNAL = {
  area: 'internal' as const,
  phase: 'PR-USER-08' as const,
  status: 'product-flow-complete' as const,
  wired: true as const,
  reserved: false as const,
  projection: true as const,
  events: true as const,
  learningRefresh: true as const,
  consumerRefresh: true as const,
  persistence: false as const,
  sql: false as const,
  upload: false as const,
  ocr: false as const,
  eventBus: false as const,
  workers: false as const,
  stores: false as const,
} as const
