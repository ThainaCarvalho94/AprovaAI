/**
 * knowledge_layer/product_flow/ports — contratos da composição Product Flow.
 *
 * PR-USER-08: ports tipados + projeção E2E + eventos + learning refresh +
 * consumer refresh; sem services/factories/internal.
 * Applications NÃO importam este diretório (Boundary Freeze).
 */

export type { ProductFlowServicePort } from './product-flow.port'
export type { PipelineCoordinatorPort } from './pipeline-coordinator.port'
export type { LearningRefreshPort } from './learning-refresh.port'
export type { LearningRefreshOrchestrationPort } from './learning-refresh-orchestration.port'
export type { LearningRefreshReadPort } from './learning-refresh-read.port'
export type { ConsumerRefreshPort } from './consumer-refresh.port'
export type { ConsumerRefreshReadPort } from './consumer-refresh-read.port'
export type { KnowledgePipelinePort } from './knowledge-pipeline.port'
export type { PipelineProjectionPort } from './pipeline-projection.port'
export type { PipelineProjectionReadPort } from './pipeline-projection-read.port'
export type { PipelineEventPort } from './pipeline-event.port'
export type { PipelineEventRegistryPort } from './pipeline-event-registry.port'

export type {
  ConsumerRefreshDependencies,
  ConsumerRefreshId,
  ConsumerRefreshMetadata,
  ConsumerRefreshSequence,
  ConsumerRefreshSummary,
  ConsumerRefreshTarget,
  ConsumerRefreshView,
  FulfillPublicMethod,
  LearningRefreshNeed,
  LearningRefreshView,
  PipelineConsumerView,
  PipelineEventContract,
  PipelineEventId,
  PipelineEventMetadata,
  PipelineEventView,
  PipelineProgressView,
  PipelineProjectionView,
  PipelinePublisherView,
  PipelineStageId,
  PipelineStageView,
  PipelineStateView,
  PipelineStatusView,
  PipelineStepId,
  PipelineStepView,
  PipelineSummary,
  ProductFlowMetadata,
  ProductFlowNeed,
  ProductFlowScope,
  RefreshFlowView,
  RefreshMetadata,
  RefreshSummary,
  RefreshTargetId,
  RefreshTargetView,
} from './public-types'

export {
  CONSUMER_REFRESH_SEQUENCE,
  FULFILL_PUBLIC_METHODS,
  KL_PRODUCT_FLOW_CONTRACTS,
  PIPELINE_EVENT_ORDER,
  PIPELINE_STAGE_ORDER,
  PIPELINE_STEP_ORDER,
  REFRESH_TARGET_ORDER,
} from './public-types'

/** Bundle tipado retornado por createProductFlow(). */
export type ProductFlowComposition = {
  productFlow: import('./product-flow.port').ProductFlowServicePort
  coordinator: import('./pipeline-coordinator.port').PipelineCoordinatorPort
  knowledgePipeline: import('./knowledge-pipeline.port').KnowledgePipelinePort
  learningRefresh: import('./learning-refresh.port').LearningRefreshPort
  pipelineProjection: import('./pipeline-projection.port').PipelineProjectionPort
  pipelineEventContracts: import('./pipeline-event.port').PipelineEventPort
  learningRefreshOrchestration: import('./learning-refresh-orchestration.port').LearningRefreshOrchestrationPort
  consumerRefreshComposition: import('./consumer-refresh.port').ConsumerRefreshPort
}
