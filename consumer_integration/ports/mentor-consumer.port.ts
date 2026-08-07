/**
 * consumer_integration/ports/mentor-consumer.port — contrato Mentor AI.
 *
 * PR-CI-09: contrato público tipado. fulfill() funcional via Knowledge Services.
 */

import type { MentorConsumerView, MentorNeed } from './public-types'

/** Porta pública do consumidor Mentor AI. */
export type MentorConsumerPort = {
  /**
   * Solicita visão estrutural do Mentor AI.
   * PR-CI-09: fulfill() via Knowledge Services (porta pública).
   */
  fulfill(need: MentorNeed): Promise<MentorConsumerView>
}
