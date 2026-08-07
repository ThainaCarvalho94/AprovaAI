/**
 * PipelineProjectionService — projeção E2E `requested`…`consumed` (PR-USER-03).
 *
 * Deriva views exclusivamente de contratos/portas públicas já existentes.
 * Sem upload · OCR · Search · Intelligence · Learning · Event Bus · persistência.
 * Nenhum estado mutável. Nenhuma chamada funcional de runtime.
 */

import type { KnowledgeServices } from '@/knowledge_layer'
import type { LearningEngineRuntime } from '@/learning_engine'

import type { KnowledgePipelinePort } from '../ports/knowledge-pipeline.port'
import type { LearningRefreshPort } from '../ports/learning-refresh.port'
import type { PipelineProjectionPort } from '../ports/pipeline-projection.port'
import type {
  PipelineProgressView,
  PipelineProjectionView,
  PipelineStageView,
  PipelineStatusView,
  PipelineSummary,
  ProductFlowNeed,
} from '../ports/public-types'
import { PIPELINE_STAGE_ORDER } from '../ports/public-types'
import {
  assertCanonicalStageOrder,
  buildCanonicalStageViews,
} from './pipeline-projection-catalog'
import { assertProductFlowNeed } from './pipeline-contracts'

export type PipelineProjectionServiceDeps = {
  knowledgeServices: KnowledgeServices
  learningEngine: LearningEngineRuntime
  /** Reuso PR-USER-02 — presença de superfícies KS (sem execução). */
  knowledgePipeline: KnowledgePipelinePort
  /** Reuso PR-USER-02 — contrato LE (sem fulfill*). */
  learningRefresh: LearningRefreshPort
}

export const PIPELINE_PROJECTION_STATUS: PipelineStatusView = {
  status: 'product-flow-complete',
  phase: 'PR-USER-08',
  projection: true,
  execution: false,
  events: true,
  learningRefresh: true,
  consumerRefresh: true,
  ui: false,
  pipeline: true,
  knowledgeServices: true,
  learningEngine: true,
}

function buildProgress(stages: PipelineStageView[]): PipelineProgressView {
  const completed_count = stages.filter((s) => s.completed).length
  const pending_count = stages.filter((s) => s.pending).length
  const total_stages = stages.length
  const current =
    stages.find((s) => s.pending && !s.completed)?.stage ??
    PIPELINE_STAGE_ORDER[0]

  return {
    total_stages,
    completed_count,
    pending_count,
    current_stage: current,
    percent:
      total_stages === 0
        ? 0
        : Math.round((completed_count / total_stages) * 100),
    projection: true,
    execution: false,
  }
}

function buildSummary(stages: PipelineStageView[]): PipelineSummary {
  const order_valid = assertCanonicalStageOrder(stages)
  const mandatory_stages_present =
    order_valid &&
    PIPELINE_STAGE_ORDER.every((id) => stages.some((s) => s.stage === id))

  return {
    stage_count: stages.length,
    order_valid,
    mandatory_stages_present,
    projection: true,
    execution: false,
    persistence: false,
    events: true,
    public_ports_only: true,
  }
}

function toProjectionView(
  need: ProductFlowNeed,
  stages: PipelineStageView[],
): PipelineProjectionView {
  const progress = buildProgress(stages)
  const summary = buildSummary(stages)
  const completed_stages = stages.filter((s) => s.completed).map((s) => s.stage)
  const pending_stages = stages.filter((s) => s.pending).map((s) => s.stage)

  return {
    need_intent: need.intent,
    stages,
    progress,
    summary,
    status: { ...PIPELINE_PROJECTION_STATUS },
    current_stage: progress.current_stage,
    completed_stages,
    pending_stages,
    order_valid: summary.order_valid,
    projection: true,
    execution: false,
    persistence: false,
    events: true,
    ui: false,
  }
}

/**
 * Factory do serviço de projeção — composição pura sobre portas públicas.
 */
export function createPipelineProjectionService(
  deps: PipelineProjectionServiceDeps,
): PipelineProjectionPort {
  async function project(need: ProductFlowNeed): Promise<PipelineProjectionView> {
    assertProductFlowNeed(need)

    // Reuso de portas públicas de composição — somente contratos.
    await deps.knowledgePipeline.validateKnowledgeContracts(need)
    await deps.learningRefresh.validateRefreshContract({
      intent: need.intent,
      scope: need.scope,
      trigger: 'pipeline',
      correlation_ref: need.correlation_ref,
    })

    // Presença tipada das deps públicas (sem invocar métodos KS/LE de execução).
    void deps.knowledgeServices
    void deps.learningEngine

    const stages = buildCanonicalStageViews({ contractReady: true })
    return toProjectionView(need, stages)
  }

  return {
    async buildPipeline(need) {
      return project(need)
    },

    async resolvePipeline(need) {
      return project(need)
    },

    async resolveCurrentStage(need) {
      const view = await project(need)
      const current =
        view.stages.find((s) => s.stage === view.current_stage) ??
        view.stages[0]
      return current
    },

    async resolveCompletedStages(need) {
      const view = await project(need)
      return view.stages.filter((s) => s.completed)
    },

    async resolvePendingStages(need) {
      const view = await project(need)
      return view.stages.filter((s) => s.pending)
    },

    async buildPipelineView(need) {
      return project(need)
    },
  }
}
