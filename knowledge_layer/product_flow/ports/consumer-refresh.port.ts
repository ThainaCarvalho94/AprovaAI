/**
 * ConsumerRefreshPort — composição estrutural de Consumer Refresh (PR-USER-06).
 *
 * Cadeia: LearningRefreshRequested → Learning Engine → fulfill* (Dashboard…Mentor).
 * Sem execução de fulfill*. Sem Event Bus. Sem Knowledge Services.
 */

import type {
  ConsumerRefreshDependencies,
  ConsumerRefreshId,
  ConsumerRefreshSequence,
  ConsumerRefreshTarget,
  ConsumerRefreshView,
  LearningRefreshNeed,
} from './public-types'

/**
 * Porta completa de composição estrutural do Consumer Refresh.
 * Nenhuma etapa é executada; nenhum consumer acessa KS.
 */
export type ConsumerRefreshPort = {
  /** Constrói a composição estrutural do refresh dos consumers. */
  buildConsumerRefresh(
    need: LearningRefreshNeed,
  ): Promise<ConsumerRefreshSequence>

  /** Resolve os 6 consumers canônicos (via fulfill* LE). */
  resolveConsumers(
    need: LearningRefreshNeed,
  ): Promise<ConsumerRefreshTarget[]>

  /** Resolve a sequência canônica de refresh. */
  resolveRefreshSequence(
    need: LearningRefreshNeed,
  ): Promise<ConsumerRefreshId[]>

  /** View agregada de Consumer Refresh (ConsumerRefreshView). */
  buildConsumerRefreshView(
    need: LearningRefreshNeed,
  ): Promise<ConsumerRefreshView>

  /** Resolve dependências estruturais (LE + LearningRefreshPort; sem KS). */
  resolveDependencies(
    need: LearningRefreshNeed,
  ): Promise<ConsumerRefreshDependencies>
}
