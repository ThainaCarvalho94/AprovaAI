/**
 * consumer_integration/services — consumers do Consumer Integration.
 *
 * PR-CI-02: recebem Knowledge Services por DI.
 * PR-CI-03: orquestráveis via Learning Engine → Consumer Runtime.
 * PR-CI-04: DashboardConsumer.fulfill funcional.
 * PR-CI-05: StudySessionConsumer.fulfill funcional; Guided Study via Session.
 * PR-CI-06: CoachConsumer.fulfill funcional.
 * PR-CI-07: ReviewConsumer.fulfill funcional.
 * PR-CI-08: PracticeConsumer.fulfill funcional.
 * PR-CI-09: MentorConsumer.fulfill funcional.
 */

export {
  ConsumerIntegrationError,
  notWired,
} from './errors'
export type { ConsumerIntegrationErrorCode } from './errors'

export { createDashboardConsumer } from './dashboard.consumer'
export { createStudySessionConsumer } from './study-session.consumer'
export { createGuidedStudyConsumer } from './guided-study.consumer'
export { createCoachConsumer } from './coach.consumer'
export { createReviewConsumer } from './review.consumer'
export { createPracticeConsumer } from './practice.consumer'
export { createMentorConsumer } from './mentor.consumer'

export const CI_SERVICES = {
  area: 'services',
  phase: 'PR-CI-11' as const,
  status: 'consumer-integration-complete' as const,
  wired: true as const,
  dashboard: true as const,
  studySession: true as const,
  guidedStudy: true as const,
  coach: true as const,
  review: true as const,
  practice: true as const,
  mentor: true as const,
  placeholders: false as const,
  exposesAggregates: false as const,
  learningEngine: false as const,
  knowledgeServices: true as const,
} as const
