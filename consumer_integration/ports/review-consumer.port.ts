/**
 * consumer_integration/ports/review-consumer.port — contrato Review.
 *
 * PR-CI-07: contrato público tipado. fulfill() funcional via KS público.
 */

import type { ReviewConsumerView, ReviewNeed } from './public-types'

/** Porta pública do consumidor Review. */
export type ReviewConsumerPort = {
  /**
   * Solicita visão agregadora do Review (ReviewView).
   * Consome exclusivamente Knowledge Services (porta pública).
   */
  fulfill(need: ReviewNeed): Promise<ReviewConsumerView>
}
