/**
 * PipelineCoordinatorService — coordenação estrutural (PR-USER-02).
 *
 * Delega validação de contratos. Não executa Import/Acquisition/Publish/
 * Search/Intelligence/LE/Consumers.
 */

import type { KnowledgeServices } from '@/knowledge_layer'
import type { LearningEngineRuntime } from '@/learning_engine'

import type { PipelineCoordinatorPort } from '../ports/pipeline-coordinator.port'
import type { ProductFlowNeed } from '../ports/public-types'
import {
  buildPipelineStateView,
  CONTRACT_ONLY_STATUS,
} from './pipeline-contracts'

export type PipelineCoordinatorServiceDeps = {
  knowledgeServices: KnowledgeServices
  learningEngine: LearningEngineRuntime
}

export function createPipelineCoordinatorService(
  deps: PipelineCoordinatorServiceDeps,
): PipelineCoordinatorPort {
  return {
    getStatus() {
      return { ...CONTRACT_ONLY_STATUS }
    },

    async coordinate(need: ProductFlowNeed) {
      return buildPipelineStateView({
        need,
        knowledgeServices: deps.knowledgeServices,
        learningEngine: deps.learningEngine,
      })
    },
  }
}
