/**
 * knowledge_layer/product_flow/factories — composição-only (PR-USER-08).
 */

export { createProductFlow } from './create-product-flow'
export type { ProductFlowDeps } from './create-product-flow'

export const KL_PRODUCT_FLOW_FACTORIES = {
  area: 'factories' as const,
  phase: 'PR-USER-08' as const,
  status: 'product-flow-complete' as const,
  composesOnly: true as const,
  wired: true as const,
  execution: false as const,
  projection: true as const,
  events: true as const,
  learningRefresh: true as const,
  consumerRefresh: true as const,
  eventBus: false as const,
  knowledgeServices: true as const,
  learningEngine: true as const,
  pipeline: true as const,
  pipelineProjection: true as const,
  pipelineEventContracts: true as const,
  learningRefreshOrchestration: true as const,
  consumerRefreshComposition: true as const,
} as const
