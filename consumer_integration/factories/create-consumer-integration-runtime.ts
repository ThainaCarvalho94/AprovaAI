/**
 * consumer_integration/factories — composição do Consumer Integration Runtime.
 *
 * PR-CI-02: compõe Consumer Runtime + Knowledge Services (adapter thin).
 * PR-CI-03: injetado por createLearningEngine() (LE → CI → KS).
 * PR-CI-04: DashboardConsumer funcional.
 * PR-CI-05: StudySessionConsumer funcional; Guided Study = capability da Session.
 * PR-CI-06: CoachConsumer funcional.
 * PR-CI-07: ReviewConsumer funcional.
 * PR-CI-08: PracticeConsumer funcional.
 * PR-CI-09: MentorConsumer funcional.
 * Sem regras de negócio. Sem SQL. Sem import de Learning Engine (sem ciclo).
 */

import type { KnowledgeServices } from '@/knowledge_layer'

import { createKnowledgeServicesAdapter } from '../internal/knowledge-services.adapter'
import type { ConsumerRuntimePort } from '../ports'
import {
  createCoachConsumer,
  createDashboardConsumer,
  createGuidedStudyConsumer,
  createMentorConsumer,
  createPracticeConsumer,
  createReviewConsumer,
  createStudySessionConsumer,
} from '../services'

/** Dependências opcionais — KS injetável; default via createKnowledgeServices(). */
export type ConsumerIntegrationRuntimeDeps = {
  knowledgeServices?: KnowledgeServices
}

/**
 * Factory estrutural: compõe o bundle do Consumer Integration Runtime
 * com Knowledge Services injetado nos consumers.
 * Dashboard + Study Session + Coach + Review + Practice + Mentor funcionais
 * (PR-CI-09); Guided Study via Session.
 * Retorno = ConsumerRuntimePort (consumido pelo Learning Engine).
 */
export function createConsumerIntegrationRuntime(
  deps: ConsumerIntegrationRuntimeDeps = {},
): ConsumerRuntimePort {
  const knowledgeServices = createKnowledgeServicesAdapter({
    knowledgeServices: deps.knowledgeServices,
  })

  return {
    dashboard: createDashboardConsumer({ knowledgeServices }),
    studySession: createStudySessionConsumer({ knowledgeServices }),
    guidedStudy: createGuidedStudyConsumer({ knowledgeServices }),
    coach: createCoachConsumer({ knowledgeServices }),
    review: createReviewConsumer({ knowledgeServices }),
    practice: createPracticeConsumer({ knowledgeServices }),
    mentor: createMentorConsumer({ knowledgeServices }),
  }
}
