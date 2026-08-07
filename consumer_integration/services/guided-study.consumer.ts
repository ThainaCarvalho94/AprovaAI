/**
 * consumer_integration/services/guided-study.consumer — Guided Study capability.
 *
 * PR-CI-05 / G-CI-06: Guided Study NÃO é consumer independente nem runtime novo.
 * Delega à resolução da Study Session com mode=`guided`.
 * Sem lógica própria de Knowledge Services. Sem Search direto.
 */

import type { ConsumerKnowledgeDeps } from '../ports/knowledge-services.port'
import type { GuidedStudyConsumerPort } from '../ports/guided-study-consumer.port'
import type { GuidedStudyConsumerView } from '../ports/public-types'
import { fulfillStudySessionNeed } from './study-session.fulfill'

export function createGuidedStudyConsumer(
  deps: ConsumerKnowledgeDeps,
): GuidedStudyConsumerPort {
  const ks = deps.knowledgeServices

  return {
    async fulfill(need) {
      const sessionView = await fulfillStudySessionNeed(ks, {
        intent: need.intent,
        scope: need.scope,
        session_id: need.session_id,
        capabilities: need.capabilities,
        mode: 'guided',
      })

      const view: GuidedStudyConsumerView = {
        mission: sessionView.mission,
        assembled_context: sessionView.assembled_context,
        recommendations: sessionView.recommendations,
        summary: sessionView.summary,
        review: sessionView.review,
        evidence: sessionView.evidence,
        graph: sessionView.graph,
        runtime_status: sessionView.runtime_status,
        metadata: {
          wired: true,
          learning_engine: true,
          knowledge_services: true,
          consumer: 'guided_study',
          via_study_session: true,
          mode: 'guided',
          session_id: need.session_id,
          capabilities: sessionView.metadata.capabilities,
        },
      }

      return view
    },
  }
}
