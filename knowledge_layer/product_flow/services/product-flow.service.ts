/**
 * ProductFlowService — fachada de composição (PR-USER-02).
 *
 * Orquestra Validation + Coordinator + KnowledgePipeline + LearningRefresh.
 * Nenhuma execução de etapa. Nenhuma regra de negócio nova.
 */

import type { KnowledgeServices } from '@/knowledge_layer'
import type { LearningEngineRuntime } from '@/learning_engine'

import type { ProductFlowServicePort } from '../ports/product-flow.port'
import type {
  LearningRefreshNeed,
  ProductFlowNeed,
} from '../ports/public-types'
import { PRODUCT_FLOW_META } from '../runtime-meta'
import { CONTRACT_ONLY_STATUS } from './pipeline-contracts'
import { createProductFlowValidationService } from './product-flow-validation.service'

export type ProductFlowServiceDeps = {
  knowledgeServices: KnowledgeServices
  learningEngine: LearningEngineRuntime
}

export function createProductFlowService(
  deps: ProductFlowServiceDeps,
): ProductFlowServicePort {
  const validation = createProductFlowValidationService(deps)

  return {
    getMetadata() {
      return PRODUCT_FLOW_META
    },

    getStatus() {
      return { ...CONTRACT_ONLY_STATUS }
    },

    async validatePipeline(need: ProductFlowNeed) {
      return validation.validatePipeline(need)
    },

    async validateLearningRefresh(need: LearningRefreshNeed) {
      return validation.validateLearningRefresh(need)
    },
  }
}
