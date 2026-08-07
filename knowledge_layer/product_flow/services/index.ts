/**
 * knowledge_layer/product_flow/services — orquestração de composição.
 *
 * PR-USER-08: validação + projeção E2E + eventos + learning refresh +
 * consumer refresh. Sem execução. Sem I/O.
 */

export { ProductFlowError, notExecutable } from './errors'
export type { ProductFlowErrorCode } from './errors'

export { createProductFlowService } from './product-flow.service'
export type { ProductFlowServiceDeps } from './product-flow.service'

export { createPipelineCoordinatorService } from './pipeline-coordinator.service'
export type { PipelineCoordinatorServiceDeps } from './pipeline-coordinator.service'

export { createProductFlowValidationService } from './product-flow-validation.service'
export type {
  ProductFlowValidationService,
  ProductFlowValidationServiceDeps,
} from './product-flow-validation.service'

export { createKnowledgePipelineService } from './knowledge-pipeline.service'
export type { KnowledgePipelineServiceDeps } from './knowledge-pipeline.service'

export { createLearningRefreshService } from './learning-refresh.service'
export type { LearningRefreshServiceDeps } from './learning-refresh.service'

export { createPipelineProjectionService } from './pipeline-projection.service'
export type { PipelineProjectionServiceDeps } from './pipeline-projection.service'
export { PIPELINE_PROJECTION_STATUS } from './pipeline-projection.service'

export { createPipelineEventContractService } from './pipeline-event-contract.service'

export { createLearningRefreshOrchestrationService } from './learning-refresh-orchestration.service'
export type { LearningRefreshOrchestrationServiceDeps } from './learning-refresh-orchestration.service'
export {
  LEARNING_REFRESH_STATUS,
  REFRESH_FLOW_CHAIN,
  REFRESH_METADATA,
} from './learning-refresh-catalog'

export { createConsumerRefreshCompositionService } from './consumer-refresh-composition.service'
export type { ConsumerRefreshCompositionServiceDeps } from './consumer-refresh-composition.service'
export {
  CONSUMER_REFRESH_CHAIN,
  CONSUMER_REFRESH_METADATA,
  CONSUMER_REFRESH_STATUS,
} from './consumer-refresh-catalog'

export {
  CONSUMER_REFRESH_SEQUENCE,
  FULFILL_PUBLIC_METHODS,
  PIPELINE_EVENT_ORDER,
  PIPELINE_STAGE_ORDER,
  PIPELINE_STEP_ORDER,
  REFRESH_TARGET_ORDER,
} from '../ports/public-types'

export const KL_PRODUCT_FLOW_SERVICES = {
  area: 'services' as const,
  phase: 'PR-USER-08' as const,
  status: 'product-flow-complete' as const,
  orchestratesOnly: true as const,
  projectsOnly: true as const,
  contractsOnly: true as const,
  execution: false as const,
  productFlow: true as const,
  pipelineCoordinator: true as const,
  productFlowValidation: true as const,
  knowledgePipeline: true as const,
  learningRefresh: true as const,
  pipelineProjection: true as const,
  pipelineEventContracts: true as const,
  learningRefreshOrchestration: true as const,
  consumerRefreshComposition: true as const,
  placeholders: false as const,
  eventBus: false as const,
  workers: false as const,
} as const
