/**
 * knowledge_layer/product_flow — Camada de composição Real User Knowledge Pipeline.
 *
 * PR-USER-08: Final Cleanup & Docs Sync (identidade sincronizada).
 *
 * NÃO é runtime. NÃO é bounded context.
 * Orquestra contratos das portas públicas:
 *   - `@/knowledge_layer` (KnowledgeServices)
 *   - `@/learning_engine` (LearningEngineRuntime)
 *
 * Nunca importa: core/, processing/, repositories/, search/, intelligence/,
 * acquisition/, product_publication/, consumer_integration, mentor.
 * Nunca chama create*Runtime internos.
 *
 * Applications NÃO importam este diretório (Boundary Freeze / AT-USER-00).
 * `createProductFlow` nunca no barrel `@/knowledge_layer`.
 *
 * Sem upload · OCR · processamento · filas · workers · Event Bus · UI · migrations.
 */

import { PRODUCT_FLOW_META } from './runtime-meta'

/** Identidade da composição Product Flow — superfície de módulo (não runtime). */
export const PRODUCT_FLOW = {
  ...PRODUCT_FLOW_META,
  sprint: 5 as const,
  pr: 'PR-USER-08' as const,
} as const

export type ProductFlowIdentity = typeof PRODUCT_FLOW

export { PRODUCT_FLOW_META } from './runtime-meta'
export type { ProductFlowMeta } from './runtime-meta'

export { createProductFlow } from './factories'
export type { ProductFlowDeps } from './factories/create-product-flow'
export { KL_PRODUCT_FLOW_FACTORIES } from './factories'

export {
  createConsumerRefreshCompositionService,
  createKnowledgePipelineService,
  createLearningRefreshOrchestrationService,
  createLearningRefreshService,
  createPipelineCoordinatorService,
  createPipelineEventContractService,
  createPipelineProjectionService,
  createProductFlowService,
  createProductFlowValidationService,
  CONSUMER_REFRESH_CHAIN,
  CONSUMER_REFRESH_METADATA,
  CONSUMER_REFRESH_STATUS,
  KL_PRODUCT_FLOW_SERVICES,
  LEARNING_REFRESH_STATUS,
  PIPELINE_PROJECTION_STATUS,
  ProductFlowError,
  REFRESH_FLOW_CHAIN,
  REFRESH_METADATA,
  notExecutable,
} from './services'
export type {
  ConsumerRefreshCompositionServiceDeps,
  KnowledgePipelineServiceDeps,
  LearningRefreshOrchestrationServiceDeps,
  LearningRefreshServiceDeps,
  PipelineCoordinatorServiceDeps,
  PipelineProjectionServiceDeps,
  ProductFlowErrorCode,
  ProductFlowServiceDeps,
  ProductFlowValidationService,
  ProductFlowValidationServiceDeps,
} from './services'

export type {
  ConsumerRefreshDependencies,
  ConsumerRefreshId,
  ConsumerRefreshMetadata,
  ConsumerRefreshPort,
  ConsumerRefreshReadPort,
  ConsumerRefreshSequence,
  ConsumerRefreshSummary,
  ConsumerRefreshTarget,
  ConsumerRefreshView,
  FulfillPublicMethod,
  KnowledgePipelinePort,
  LearningRefreshNeed,
  LearningRefreshOrchestrationPort,
  LearningRefreshPort,
  LearningRefreshReadPort,
  LearningRefreshView,
  PipelineConsumerView,
  PipelineCoordinatorPort,
  PipelineEventContract,
  PipelineEventId,
  PipelineEventMetadata,
  PipelineEventPort,
  PipelineEventRegistryPort,
  PipelineEventView,
  PipelineProgressView,
  PipelineProjectionPort,
  PipelineProjectionReadPort,
  PipelineProjectionView,
  PipelinePublisherView,
  PipelineStageId,
  PipelineStageView,
  PipelineStateView,
  PipelineStatusView,
  PipelineStepId,
  PipelineStepView,
  PipelineSummary,
  ProductFlowComposition,
  ProductFlowMetadata,
  ProductFlowNeed,
  ProductFlowScope,
  ProductFlowServicePort,
  RefreshFlowView,
  RefreshMetadata,
  RefreshSummary,
  RefreshTargetId,
  RefreshTargetView,
} from './ports'

export {
  CONSUMER_REFRESH_SEQUENCE,
  FULFILL_PUBLIC_METHODS,
  KL_PRODUCT_FLOW_CONTRACTS,
  PIPELINE_EVENT_ORDER,
  PIPELINE_STAGE_ORDER,
  PIPELINE_STEP_ORDER,
  REFRESH_TARGET_ORDER,
} from './ports'

export { KL_PRODUCT_FLOW_TYPES } from './types'
export { KL_PRODUCT_FLOW_INTERNAL } from './internal'
