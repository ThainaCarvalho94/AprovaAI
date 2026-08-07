/**
 * knowledge_layer/product_flow/factories — composição Product Flow (PR-USER-08).
 *
 * createProductFlow() recebe KnowledgeServices + LearningEngine (portas públicas).
 * Nenhuma dependência interna de runtime.
 * Nenhuma execução. Composição de validação + projeção E2E + eventos + refresh.
 *
 * Applications NÃO importam este diretório — Boundary Freeze.
 */

import type { KnowledgeServices } from '@/knowledge_layer'
import type { LearningEngineRuntime } from '@/learning_engine'

import type { ProductFlowComposition } from '../ports'
import {
  createConsumerRefreshCompositionService,
  createKnowledgePipelineService,
  createLearningRefreshOrchestrationService,
  createLearningRefreshService,
  createPipelineCoordinatorService,
  createPipelineEventContractService,
  createPipelineProjectionService,
  createProductFlowService,
} from '../services'

/**
 * Dependências obrigatórias — apenas portas públicas.
 * Sem create*Runtime internos. Sem Consumer Integration direto.
 */
export type ProductFlowDeps = {
  knowledgeServices: KnowledgeServices
  /** Alias canônico do épico: LearningEngine = LearningEngineRuntime público. */
  learningEngine: LearningEngineRuntime
}

/**
 * Factory estrutural: compõe a camada Product Flow.
 * Recebe KS + LE. Não instancia runtimes. Não executa pipeline.
 * Passa a compor ConsumerRefreshCompositionService (PR-USER-06).
 * Sem alterar contratos públicos KS/LE.
 */
export function createProductFlow(
  deps: ProductFlowDeps,
): ProductFlowComposition {
  const { knowledgeServices, learningEngine } = deps

  const productFlow = createProductFlowService({
    knowledgeServices,
    learningEngine,
  })
  const coordinator = createPipelineCoordinatorService({
    knowledgeServices,
    learningEngine,
  })
  const knowledgePipeline = createKnowledgePipelineService({
    knowledgeServices,
    learningEngine,
  })
  const learningRefresh = createLearningRefreshService({
    learningEngine,
  })
  const pipelineProjection = createPipelineProjectionService({
    knowledgeServices,
    learningEngine,
    knowledgePipeline,
    learningRefresh,
  })
  const pipelineEventContracts = createPipelineEventContractService()
  const learningRefreshOrchestration =
    createLearningRefreshOrchestrationService({
      learningEngine,
      learningRefresh,
      pipelineEventContracts,
    })
  const consumerRefreshComposition = createConsumerRefreshCompositionService({
    learningEngine,
    learningRefresh,
  })

  return {
    productFlow,
    coordinator,
    knowledgePipeline,
    learningRefresh,
    pipelineProjection,
    pipelineEventContracts,
    learningRefreshOrchestration,
    consumerRefreshComposition,
  }
}
