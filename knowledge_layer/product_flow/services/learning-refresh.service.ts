/**
 * LearningRefreshService — contrato de refresh via LE (PR-USER-02).
 *
 * Não chama fulfill*. Não muta snapshot. Não emite eventos.
 */

import type { LearningEngineRuntime } from '@/learning_engine'

import type { LearningRefreshPort } from '../ports/learning-refresh.port'
import type { LearningRefreshNeed } from '../ports/public-types'
import {
  assertProductFlowNeed,
  CONTRACT_ONLY_STATUS,
  hasLearningPublicSurfaces,
} from './pipeline-contracts'
import { ProductFlowError } from './errors'

export type LearningRefreshServiceDeps = {
  learningEngine: LearningEngineRuntime
}

export function createLearningRefreshService(
  deps: LearningRefreshServiceDeps,
): LearningRefreshPort {
  return {
    async validateRefreshContract(need: LearningRefreshNeed) {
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
