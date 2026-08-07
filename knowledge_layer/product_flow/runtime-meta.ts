/**
 * Identidade de fase da composição Product Flow (PR-USER-08).
 *
 * Camada de composição do Real User Knowledge Pipeline — NÃO é runtime,
 * NÃO é bounded context. Orquestra contratos das portas públicas
 * `@/knowledge_layer` e `@/learning_engine` sem executar etapas.
 *
 * Status oficial: `product-flow-complete`
 * (fechamento documental; flags funcionais idênticas; sem execução).
 * Não altera Foundation / Search / Intelligence / CI / Acquisition /
 * Product Publication / Learning Engine / Dependency Direction.
 */

export const PRODUCT_FLOW_META = {
  module: 'knowledge_layer/product_flow' as const,

  /** Composição — nunca bounded context / runtime. */
  composition: 'product-flow' as const,

  phase: 'PR-USER-08' as const,

  status: 'product-flow-complete' as const,

  /** Portas públicas conhecidas pela composição. */
  knowledgeServices: true as const,

  learningEngine: true as const,

  /** Contratos de pipeline ponta a ponta materializados. */
  pipeline: true as const,

  /** Projeção E2E `requested`…`consumed` (PR-USER-03). */
  projection: true as const,

  /** Sem execução de etapas nesta fase. */
  execution: false as const,

  /** Contratos tipados de eventos (PR-USER-04); sem bus. */
  events: true as const,

  /** Orquestração estrutural de Learning Refresh (PR-USER-05). */
  learningRefresh: true as const,

  /** Composição estrutural de Consumer Refresh (PR-USER-06). */
  consumerRefresh: true as const,

  ui: false as const,

  /** Projeção E2E + eventos + learning refresh + consumer refresh wired. */
  wired: true as const,

  publicDoorKnowledge: '@/knowledge_layer' as const,

  publicDoorLearning: '@/learning_engine' as const,

  foundation: 'foundation-runtime-complete' as const,

  search: 'search-runtime-complete' as const,

  intelligence: 'intelligence-runtime-complete' as const,

  consumerIntegration: 'consumer-integration-complete' as const,

  acquisition: 'acquisition-runtime-complete' as const,

  productPublication: 'product-publication-runtime-complete' as const,

  upload: false as const,

  ocr: false as const,

  processing: false as const,

  storage: false as const,

  migrations: false as const,

  eventBus: false as const,

  workers: false as const,

  queues: false as const,

  persistence: false as const,
} as const

export type ProductFlowMeta = typeof PRODUCT_FLOW_META
