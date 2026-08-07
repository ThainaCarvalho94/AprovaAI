/**
 * LearningRefreshOrchestrationService — orquestração estrutural (PR-USER-05).
 *
 * Cadeia: RecommendationsReady → LearningRefreshRequested → Learning Engine → consumers.
 * Reusa LearningRefreshPort + PipelineEventPort.
 * Sem fulfill* · sem Event Bus · sem filas · sem workers · sem acesso KS pelos consumers.
 */

import type { LearningEngineRuntime } from '@/learning_engine'

import type { LearningRefreshOrchestrationPort } from '../ports/learning-refresh-orchestration.port'
import type { LearningRefreshPort } from '../ports/learning-refresh.port'
import type { PipelineEventPort } from '../ports/pipeline-event.port'
import type {
  LearningRefreshNeed,
  LearningRefreshView,
  RefreshFlowView,
  RefreshTargetId,
  RefreshTargetView,
} from '../ports/public-types'
import { ProductFlowError } from './errors'
import {
  buildRefreshFlowView,
  toLearningRefreshView,
} from './learning-refresh-catalog'
import { hasLearningPublicSurfaces } from './pipeline-contracts'

export type LearningRefreshOrchestrationServiceDeps = {
  learningEngine: LearningEngineRuntime
  /** Reuso PR-USER-02 — contrato LE (sem fulfill*). */
  learningRefresh: LearningRefreshPort
  /** Reuso PR-USER-04 — contratos RecommendationsReady / LearningRefreshRequested. */
  pipelineEventContracts: PipelineEventPort
}

/**
 * Valida contratos estruturais da cadeia de refresh — sem execução.
 */
async function assertRefreshContracts(
  deps: LearningRefreshOrchestrationServiceDeps,
  need: LearningRefreshNeed,
): Promise<void> {
  await deps.learningRefresh.validateRefreshContract(need)

  if (!hasLearningPublicSurfaces(deps.learningEngine)) {
    throw new ProductFlowError(
      'MISSING_PUBLIC_PORT',
      'LearningEngine público incompleto para Learning Refresh Orchestration.',
    )
  }

  const ready = await deps.pipelineEventContracts.resolveEvent(
    'RecommendationsReady',
  )
  const refresh = await deps.pipelineEventContracts.resolveEvent(
    'LearningRefreshRequested',
  )

  if (ready.order >= refresh.order) {
    throw new ProductFlowError(
      'INVALID_INPUT',
      'RecommendationsReady deve preceder LearningRefreshRequested (E-USER-04).',
    )
  }

  if (ready.consumers[0]?.consumer !== 'learning_engine') {
    throw new ProductFlowError(
      'INVALID_INPUT',
      'RecommendationsReady deve consumir Learning Engine.',
    )
  }

  if (refresh.consumers[0]?.consumer !== 'learning_engine') {
    throw new ProductFlowError(
      'INVALID_INPUT',
      'LearningRefreshRequested deve consumir Learning Engine.',
    )
  }
}

/**
 * Factory do serviço de orquestração estrutural — composição pura.
 * Nenhuma execução de refresh. Nenhum Event Bus.
 */
export function createLearningRefreshOrchestrationService(
  deps: LearningRefreshOrchestrationServiceDeps,
): LearningRefreshOrchestrationPort {
  async function compose(need: LearningRefreshNeed): Promise<LearningRefreshView> {
    await assertRefreshContracts(deps, need)
    return toLearningRefreshView(need)
  }

  return {
    async buildRefreshFlow(need): Promise<RefreshFlowView> {
      await assertRefreshContracts(deps, need)
      return buildRefreshFlowView()
    },

    async resolveRefresh(need) {
      return compose(need)
    },

    async resolveTargets(need): Promise<RefreshTargetView[]> {
      const view = await compose(need)
      return view.targets.map((t) => ({ ...t }))
    },

    async resolveRefreshOrder(need): Promise<RefreshTargetId[]> {
      const view = await compose(need)
      return [...view.order]
    },

    async buildRefreshView(need) {
      return compose(need)
    },
  }
}
