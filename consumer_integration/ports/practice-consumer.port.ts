/**
 * consumer_integration/ports/practice-consumer.port — contrato Practice.
 *
 * PR-CI-08: contrato público tipado. fulfill() funcional via Knowledge Services.
 */

import type { PracticeConsumerView, PracticeNeed } from './public-types'

/** Porta pública do consumidor Practice. */
export type PracticeConsumerPort = {
  /**
   * Solicita visão agregadora do Practice (somente DTOs públicos).
   * PR-CI-08: funcional via KS (recommendation · derived.summary · runtime status).
   */
  fulfill(need: PracticeNeed): Promise<PracticeConsumerView>
}
