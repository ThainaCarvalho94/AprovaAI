/**
 * consumer_integration/services/study-session.consumer — StudySessionConsumer.
 *
 * PR-CI-05: fulfill() funcional via Knowledge Services (porta pública).
 * Guided Study é capability interna (mode/capability) — G-CI-06.
 * Sem algoritmos novos. Sem regra pedagógica. Sem Search direto.
 * Sem imports de intelligence/** · search/** · foundation/** · repositories.
 */

import type { ConsumerKnowledgeDeps } from '../ports/knowledge-services.port'
import type { StudySessionConsumerPort } from '../ports/study-session-consumer.port'
import { fulfillStudySessionNeed } from './study-session.fulfill'

export function createStudySessionConsumer(
  deps: ConsumerKnowledgeDeps,
): StudySessionConsumerPort {
  const ks = deps.knowledgeServices

  return {
    async fulfill(need) {
      return fulfillStudySessionNeed(ks, need)
    },
  }
}
