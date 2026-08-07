/**
 * consumer_integration/ports/coach-consumer.port — contrato Coach.
 *
 * PR-CI-06: contrato público tipado. fulfill() funcional via Consumer Runtime.
 */

import type { CoachConsumerView, CoachNeed } from './public-types'

/** Porta pública do consumidor Coach. */
export type CoachConsumerPort = {
  /**
   * Solicita visão estrutural do Coach.
   * PR-CI-06: funcional — agrega DTOs públicos via Knowledge Services.
   */
  fulfill(need: CoachNeed): Promise<CoachConsumerView>
}
