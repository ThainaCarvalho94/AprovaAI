/**
 * consumer_integration/ports/consumer-runtime.port — contrato do Consumer Runtime.
 *
 * PR-CI-03: superfície que o Learning Engine injeta / orquestra.
 * Alias do bundle composto por createConsumerIntegrationRuntime().
 * Sem lógica. Sem segunda porta KS.
 */

import type { CoachConsumerPort } from './coach-consumer.port'
import type { DashboardConsumerPort } from './dashboard-consumer.port'
import type { GuidedStudyConsumerPort } from './guided-study-consumer.port'
import type { MentorConsumerPort } from './mentor-consumer.port'
import type { PracticeConsumerPort } from './practice-consumer.port'
import type { ReviewConsumerPort } from './review-consumer.port'
import type { StudySessionConsumerPort } from './study-session-consumer.port'

/**
 * Port do Consumer Runtime — bundle tipado dos consumers oficiais.
 * Learning Engine depende exclusivamente deste contrato (não de KS direto).
 */
export type ConsumerRuntimePort = {
  dashboard: DashboardConsumerPort
  studySession: StudySessionConsumerPort
  guidedStudy: GuidedStudyConsumerPort
  coach: CoachConsumerPort
  review: ReviewConsumerPort
  practice: PracticeConsumerPort
  mentor: MentorConsumerPort
}
