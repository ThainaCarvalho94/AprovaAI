/**
 * consumer_integration/ports/study-session-consumer.port — contrato Study Session.
 *
 * PR-CI-05: fulfill funcional via Knowledge Services (orquestrado pelo LE).
 */

import type {
  StudySessionConsumerView,
  StudySessionNeed,
} from './public-types'

/** Porta pública do consumidor Study Session. */
export type StudySessionConsumerPort = {
  /**
   * Solicita visão agregada da Study Session (StudySessionView).
   * Guided Study = capability via need.mode / capabilities.
   */
  fulfill(need: StudySessionNeed): Promise<StudySessionConsumerView>
}
