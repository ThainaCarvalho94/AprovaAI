/**
 * ConsumerRefreshCompositionService — composição estrutural (PR-USER-06).
 *
 * Cadeia: LearningRefreshRequested → Learning Engine → fulfill* (Dashboard…Mentor).
 * Reusa LearningRefreshPort. Verifica presença de fulfill* (typeof) sem invocar.
 * Sem execução · sem Event Bus · sem Knowledge Services · sem UI.
 */

import type { LearningEngineRuntime } from '@/learning_engine'

import type { ConsumerRefreshPort } from '../ports/consumer-refresh.port'
import type { LearningRefreshPort } from '../ports/learning-refresh.port'
import type {
  ConsumerRefreshId,
  ConsumerRefreshSequence,
  ConsumerRefreshTarget,
  ConsumerRefreshView,
  LearningRefreshNeed,
} from '../ports/public-types'
import {
  buildConsumerRefreshDependenciesView,
  buildConsumerRefreshSequenceView,
  toConsumerRefreshView,
} from './consumer-refresh-catalog'
import { ProductFlowError } from './errors'
import { hasLearningPublicSurfaces } from './pipeline-contracts'

export type ConsumerRefreshCompositionServiceDeps = {
  learningEngine: LearningEngineRuntime
  /** Reuso PR-USER-02 — contrato LE (sem fulfill*). */
  learningRefresh: LearningRefreshPort
}

/**
 * Valida contratos estruturais do Consumer Refresh — sem execução.
 */
async function assertConsumerRefreshContracts(
  deps: ConsumerRefreshCompositionServiceDeps,
  need: LearningRefreshNeed,
): Promise<void> {
  await deps.learningRefresh.validateRefreshContract(need)

  if (!hasLearningPublicSurfaces(deps.learningEngine)) {
    throw new ProductFlowError(
      'MISSING_PUBLIC_PORT',
      'LearningEngine público incompleto para Consumer Refresh Composition (fulfill*).',
    )
  }
}

/**
 * Factory do serviço de composição estrutural — sem execução de fulfill*.
 * Nenhuma operação de refresh. Nenhum Event Bus. Sem KS.
 */
export function createConsumerRefreshCompositionService(
  deps: ConsumerRefreshCompositionServiceDeps,
): ConsumerRefreshPort {
  async function compose(need: LearningRefreshNeed): Promise<ConsumerRefreshView> {
    await assertConsumerRefreshContracts(deps, need)
    return toConsumerRefreshView(need, true)
  }

  return {
    async buildConsumerRefresh(need): Promise<ConsumerRefreshSequence> {
      await assertConsumerRefreshContracts(deps, need)
      return buildConsumerRefreshSequenceView()
    },

    async resolveConsumers(need): Promise<ConsumerRefreshTarget[]> {
      const view = await compose(need)
      return view.consumers.map((c) => ({ ...c }))
    },

    async resolveRefreshSequence(need): Promise<ConsumerRefreshId[]> {
      const view = await compose(need)
      return [...view.order]
    },

    async buildConsumerRefreshView(need) {
      return compose(need)
    },

    async resolveDependencies(need) {
      await assertConsumerRefreshContracts(deps, need)
      return buildConsumerRefreshDependenciesView({
        fulfillSurfacesPresent: hasLearningPublicSurfaces(deps.learningEngine),
      })
    },
  }
}
