/**
 * knowledge_layer/product_flow/types — tipos da composição Product Flow.
 *
 * PR-USER-08: reexport estrutural dos DTOs de ports (projeção + eventos + refresh).
 * Sem Aggregates, Repositories, entidades KL, SQL.
 */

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
} from '../ports/public-types'

export {
  CONSUMER_REFRESH_SEQUENCE,
  FULFILL_PUBLIC_METHODS,
  PIPELINE_EVENT_ORDER,
  PIPELINE_STAGE_ORDER,
  PIPELINE_STEP_ORDER,
  REFRESH_TARGET_ORDER,
} from '../ports/public-types'

export const KL_PRODUCT_FLOW_TYPES = {
  area: 'types' as const,
  phase: 'PR-USER-08' as const,
  status: 'product-flow-complete' as const,
  exposesAggregates: false as const,
  exposesRepositories: false as const,
  exposesAsset: false as const,
  exposesInternalRuntimes: false as const,
  contractsOnly: true as const,
  projection: true as const,
  events: true as const,
  learningRefresh: true as const,
  consumerRefresh: true as const,
  execution: false as const,
  eventBus: false as const,
} as const
