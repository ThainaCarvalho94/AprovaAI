/**
 * ProductFlowValidationService — validação de contratos (PR-USER-02).
 *
 * Nenhuma regra de negócio nova. Nenhuma execução de etapa.
 */

import type { KnowledgeServices } from '@/knowledge_layer'
import type { LearningEngineRuntime } from '@/learning_engine'

import type { LearningRefreshNeed, ProductFlowNeed } from '../ports/public-types'
import {
  assertProductFlowNeed,
  buildPipelineStateView,
  CONTRACT_ONLY_STATUS,
  hasLearningPublicSurfaces,
} from './pipeline-contracts'
import { ProductFlowError } from './errors'

export type ProductFlowValidationServiceDeps = {
  knowledgeServices: KnowledgeServices
  learningEngine: LearningEngineRuntime
}

export type ProductFlowValidationService = {
  validatePipeline: ReturnType<typeof createProductFlowValidationService>['validatePipeline']
  validateLearningRefresh: ReturnType<
    typeof createProductFlowValidationService
  >['validateLearningRefresh']
}

export function createProductFlowValidationService(
  deps: ProductFlowValidationServiceDeps,
) {
  return {
    async validatePipeline(need: ProductFlowNeed) {
      return buildPipelineStateView({
        need,
        knowledgeServices: deps.knowledgeServices,
        learningEngine: deps.learningEngine,
      })
    },

    async validateLearningRefresh(need: LearningRefreshNeed) {
      assertProductFlowNeed({
        intent: need.intent,
        scope: need.scope,
        correlation_ref: need.correlation_ref,
      })
      if (!need.trigger) {
        throw new ProductFlowError(
          'INVALID_INPUT',
          'LearningRefreshNeed.trigger é obrigatório.',
        )
      }
      if (!hasLearningPublicSurfaces(deps.learningEngine)) {
        throw new ProductFlowError(
          'MISSING_PUBLIC_PORT',
          'LearningEngine público incompleto para Learning Refresh.',
        )
      }
      return { ...CONTRACT_ONLY_STATUS }
    },
  }
}
