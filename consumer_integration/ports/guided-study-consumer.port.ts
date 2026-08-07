/**
 * consumer_integration/ports/guided-study-consumer.port — contrato Guided Study.
 *
 * PR-CI-05 / G-CI-06: Guided Study é capability da Study Session —
 * não constitui consumer/runtime independente. A porta existe no boundary
 * e delega à resolução da Session (mode=`guided`).
 */

import type {
  GuidedStudyConsumerView,
  GuidedStudyNeed,
} from './public-types'

/** Porta de capability Guided Study (via Study Session). */
export type GuidedStudyConsumerPort = {
  /**
   * Solicita visão Guided Study — delega à Study Session (mode=`guided`).
   * Product UI deve preferir Learning Engine.fulfillStudySession({ mode: 'guided' }).
   */
  fulfill(need: GuidedStudyNeed): Promise<GuidedStudyConsumerView>
}
