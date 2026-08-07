/**
 * KnowledgePipelineService — validação KS-only da cadeia (PR-USER-02).
 *
 * Usa KnowledgeServices injetado. Nunca importa runtimes internos.
 */

import type { KnowledgeServices } from '@/knowledge_layer'
import type { LearningEngineRuntime } from '@/learning_engine'

import type { KnowledgePipelinePort } from '../ports/knowledge-pipeline.port'
import type { ProductFlowNeed } from '../ports/public-types'
import { buildPipelineStateView } from './pipeline-contracts'

export type KnowledgePipelineServiceDeps = {
  knowledgeServices: KnowledgeServices
  learningEngine: LearningEngineRuntime
}

export function createKnowledgePipelineService(
  deps: KnowledgePipelineServiceDeps,
): KnowledgePipelinePort {
  return {
    async validateKnowledgeContracts(need: ProductFlowNeed) {
      return buildPipelineStateView({
        need,
        knowledgeServices: deps.knowledgeServices,
        learningEngine: deps.learningEngine,
      })
    },
  }
}
