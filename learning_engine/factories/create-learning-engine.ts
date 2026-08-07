/**
 * learning_engine/factories — composição do Learning Engine Runtime.
 *
 * PR-CI-03: injeta createConsumerIntegrationRuntime() via ConsumerRuntimePort.
 * PR-CI-04: orquestra DashboardConsumer (fulfillDashboard → Consumer Runtime).
 * PR-CI-05: orquestra StudySessionConsumer (fulfillStudySession → Consumer Runtime).
 * PR-CI-06: orquestra CoachConsumer (fulfillCoach → Consumer Runtime).
 * PR-CI-07: orquestra ReviewConsumer (fulfillReview → Consumer Runtime).
 * PR-CI-08: orquestra PracticeConsumer (fulfillPractice → Consumer Runtime).
 * PR-CI-09: orquestra MentorConsumer (fulfillMentor → Consumer Runtime).
 * Composição + delegação. Sem regras pedagógicas novas. Sem algoritmos.
 * Sem Search / Interpretation / Recommendation no Learning Engine.
 *
 * Dependency Direction (obrigatória):
 *   Consumers → Learning Engine → Consumer Integration → Knowledge Services
 *     → Intelligence → Search → Foundation
 *
 * Learning Engine NÃO importa:
 *   - `@/knowledge_layer` (KS encapsulado pelo Consumer Runtime)
 *   - Search / Intelligence / Foundation runtimes
 */

import {
  createConsumerIntegrationRuntime,
  type CoachNeed,
  type CoachConsumerView,
  type ConsumerRuntimePort,
  type DashboardConsumerNeed,
  type DashboardConsumerView,
  type MentorNeed,
  type MentorConsumerView,
  type PracticeNeed,
  type PracticeConsumerView,
  type ReviewNeed,
  type ReviewConsumerView,
  type StudySessionNeed,
  type StudySessionConsumerView,
} from '@/consumer_integration'

/** Dependências opcionais — Consumer Runtime injetável; default via factory CI. */
export type LearningEngineRuntimeDeps = {
  consumerRuntime?: ConsumerRuntimePort
}

/** Bundle tipado do Learning Engine Runtime (composição + orquestração). */
export type LearningEngineRuntime = {
  consumerRuntime: ConsumerRuntimePort
  /**
   * Orquestra o Dashboard Consumer.
   * Recebe DashboardNeed → delega ao DashboardConsumer → retorna View.
   */
  fulfillDashboard(
    need: DashboardConsumerNeed,
  ): Promise<DashboardConsumerView>
  /**
   * Orquestra o Study Session Consumer (inclui Guided Study como capability).
   * Recebe StudySessionNeed → delega ao StudySessionConsumer → retorna View.
   * Sem lógica pedagógica nova — apenas delegação.
   */
  fulfillStudySession(
    need: StudySessionNeed,
  ): Promise<StudySessionConsumerView>
  /**
   * Orquestra o Coach Consumer.
   * Recebe CoachNeed → delega ao CoachConsumer → retorna View.
   * Sem lógica pedagógica nova — apenas delegação.
   */
  fulfillCoach(need: CoachNeed): Promise<CoachConsumerView>
  /**
   * Orquestra o Review Consumer.
   * Recebe ReviewNeed → delega ao ReviewConsumer → retorna View.
   * Sem lógica pedagógica nova — apenas delegação.
   */
  fulfillReview(need: ReviewNeed): Promise<ReviewConsumerView>
  /**
   * Orquestra o Practice Consumer.
   * Recebe PracticeNeed → delega ao PracticeConsumer → retorna View.
   * Sem lógica pedagógica nova — apenas delegação.
   */
  fulfillPractice(need: PracticeNeed): Promise<PracticeConsumerView>
  /**
   * Orquestra o Mentor AI Consumer.
   * Recebe MentorNeed → delega ao MentorConsumer → retorna View.
   * Sem lógica pedagógica nova — apenas delegação.
   */
  fulfillMentor(need: MentorNeed): Promise<MentorConsumerView>
}

/**
 * Factory estrutural: compõe o Learning Engine Runtime com Consumer Runtime.
 * Dashboard + Study Session + Coach + Review + Practice + Mentor funcionais
 * (PR-CI-09); Guided Study via Session.
 */
export function createLearningEngine(
  deps: LearningEngineRuntimeDeps = {},
): LearningEngineRuntime {
  const consumerRuntime =
    deps.consumerRuntime ?? createConsumerIntegrationRuntime()

  return {
    consumerRuntime,
    fulfillDashboard(need) {
      return consumerRuntime.dashboard.fulfill(need)
    },
    fulfillStudySession(need) {
      return consumerRuntime.studySession.fulfill(need)
    },
    fulfillCoach(need) {
      return consumerRuntime.coach.fulfill(need)
    },
    fulfillReview(need) {
      return consumerRuntime.review.fulfill(need)
    },
    fulfillPractice(need) {
      return consumerRuntime.practice.fulfill(need)
    },
    fulfillMentor(need) {
      return consumerRuntime.mentor.fulfill(need)
    },
  }
}
