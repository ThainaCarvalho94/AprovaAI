/**
 * ConsumerRefreshReadPort — leitura estrutural do Consumer Refresh (PR-USER-06).
 *
 * Subconjunto read-only de ConsumerRefreshPort.
 * Sem escrita. Sem store. Sem execução.
 */

import type {
  ConsumerRefreshDependencies,
  ConsumerRefreshId,
  ConsumerRefreshTarget,
  ConsumerRefreshView,
  LearningRefreshNeed,
} from './public-types'

export type ConsumerRefreshReadPort = {
  resolveConsumers(
    need: LearningRefreshNeed,
  ): Promise<ConsumerRefreshTarget[]>

  resolveRefreshSequence(
    need: LearningRefreshNeed,
  ): Promise<ConsumerRefreshId[]>

  resolveDependencies(
    need: LearningRefreshNeed,
  ): Promise<ConsumerRefreshDependencies>

  /** Alias de leitura da view agregada. */
  buildConsumerRefreshView(
    need: LearningRefreshNeed,
  ): Promise<ConsumerRefreshView>
}
