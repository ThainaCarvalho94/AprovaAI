/**
 * Catálogo canônico do Consumer Refresh (PR-USER-06).
 *
 * Sequência: Dashboard → Study Session → Coach → Review → Practice → Mentor.
 * Somente estrutura; sem fulfill* invocados; sem Event Bus; sem KS.
 */

import type {
  ConsumerRefreshDependencies,
  ConsumerRefreshId,
  ConsumerRefreshMetadata,
  ConsumerRefreshSequence,
  ConsumerRefreshSummary,
  ConsumerRefreshTarget,
  ConsumerRefreshView,
  FulfillPublicMethod,
  LearningRefreshNeed,
  PipelineStatusView,
} from '../ports/public-types'
import {
  CONSUMER_REFRESH_SEQUENCE,
  FULFILL_PUBLIC_METHODS,
} from '../ports/public-types'

type ConsumerMeta = {
  label: string
  fulfill_method: FulfillPublicMethod
}

const CONSUMER_META: Record<ConsumerRefreshId, ConsumerMeta> = {
  dashboard: {
    label: 'Dashboard',
    fulfill_method: 'fulfillDashboard',
  },
  study_session: {
    label: 'Study Session',
    fulfill_method: 'fulfillStudySession',
  },
  coach: {
    label: 'Coach',
    fulfill_method: 'fulfillCoach',
  },
  review: {
    label: 'Review',
    fulfill_method: 'fulfillReview',
  },
  practice: {
    label: 'Practice',
    fulfill_method: 'fulfillPractice',
  },
  mentor: {
    label: 'Mentor',
    fulfill_method: 'fulfillMentor',
  },
}

export const CONSUMER_REFRESH_CHAIN = [
  'LearningRefreshRequested',
  'learning_engine',
  'fulfillDashboard',
  'fulfillStudySession',
  'fulfillCoach',
  'fulfillReview',
  'fulfillPractice',
  'fulfillMentor',
] as const

export const CONSUMER_REFRESH_STATUS: PipelineStatusView = {
  status: 'product-flow-complete',
  phase: 'PR-USER-08',
  projection: true,
  execution: false,
  events: true,
  learningRefresh: true,
  consumerRefresh: true,
  ui: false,
  pipeline: true,
  knowledgeServices: true,
  learningEngine: true,
}

export const CONSUMER_REFRESH_METADATA: ConsumerRefreshMetadata = {
  status: 'product-flow-complete',
  phase: 'PR-USER-08',
  projection: true,
  learningRefresh: true,
  consumerRefresh: true,
  execution: false,
  eventBus: false,
  workers: false,
  queues: false,
  contracts_only: true,
}

/** Constrói as 6 ConsumerRefreshTarget canônicas (estrutura; sem execução). */
export function buildCanonicalConsumerRefreshTargets(): ConsumerRefreshTarget[] {
  return CONSUMER_REFRESH_SEQUENCE.map((consumer, index) => {
    const meta = CONSUMER_META[consumer]
    return {
      consumer,
      label: meta.label,
      order: index,
      fulfill_method: meta.fulfill_method,
      via_learning_engine: true as const,
      accesses_knowledge_services: false as const,
      public_port: '@/learning_engine' as const,
      executable: false as const,
      refreshed: false as const,
    }
  })
}

export function assertCanonicalConsumerRefreshOrder(
  consumers: readonly { consumer: ConsumerRefreshId }[],
): boolean {
  return (
    consumers.length === CONSUMER_REFRESH_SEQUENCE.length &&
    consumers.every((c, i) => c.consumer === CONSUMER_REFRESH_SEQUENCE[i])
  )
}

export function assertFulfillMethodsOnly(
  targets: readonly ConsumerRefreshTarget[],
): boolean {
  if (targets.length !== FULFILL_PUBLIC_METHODS.length) return false
  return targets.every(
    (t, i) =>
      t.fulfill_method === FULFILL_PUBLIC_METHODS[i] &&
      FULFILL_PUBLIC_METHODS.includes(t.fulfill_method),
  )
}

export function buildConsumerRefreshSequenceView(): ConsumerRefreshSequence {
  const consumers = buildCanonicalConsumerRefreshTargets()
  const sequence = consumers.map((c) => c.consumer)
  const fulfill_methods = consumers.map((c) => c.fulfill_method)

  return {
    trigger_event: 'LearningRefreshRequested',
    orchestrator: 'learning_engine',
    sequence,
    fulfill_methods,
    chain: CONSUMER_REFRESH_CHAIN,
    order_valid:
      assertCanonicalConsumerRefreshOrder(consumers) &&
      assertFulfillMethodsOnly(consumers),
    fulfillment_only: true,
    knowledge_services: false,
    execution: false,
    eventBus: false,
    projection: true,
    learningRefresh: true,
    consumerRefresh: true,
  }
}

function buildSummary(
  consumers: ConsumerRefreshTarget[],
): ConsumerRefreshSummary {
  const order_valid =
    assertCanonicalConsumerRefreshOrder(consumers) &&
    assertFulfillMethodsOnly(consumers)
  const consumersOk = consumers.every(
    (c) =>
      c.via_learning_engine === true &&
      c.accesses_knowledge_services === false &&
      c.public_port === '@/learning_engine',
  )

  return {
    consumer_count: consumers.length,
    fulfill_method_count: consumers.length,
    orchestrator: 'learning_engine',
    fulfillment_only: true,
    knowledge_services_absent: true,
    consumers_via_learning_engine: true,
    consumers_access_knowledge_services: false,
    order_valid: order_valid && consumersOk,
    execution: false,
    eventBus: false,
    projection: true,
    learningRefresh: true,
    consumerRefresh: true,
  }
}

export function buildConsumerRefreshDependenciesView(args: {
  fulfillSurfacesPresent: boolean
}): ConsumerRefreshDependencies {
  return {
    learning_refresh_port: true,
    learning_engine: true,
    knowledge_services: false,
    fulfill_surfaces: [...FULFILL_PUBLIC_METHODS],
    fulfill_surfaces_present: args.fulfillSurfacesPresent,
    eventBus: false,
    execution: false,
    consumerRefresh: true,
  }
}

export function toConsumerRefreshView(
  need: LearningRefreshNeed,
  fulfillSurfacesPresent: boolean,
): ConsumerRefreshView {
  const consumers = buildCanonicalConsumerRefreshTargets()
  const sequence = buildConsumerRefreshSequenceView()
  const summary = buildSummary(consumers)
  const dependencies = buildConsumerRefreshDependenciesView({
    fulfillSurfacesPresent,
  })

  return {
    need_intent: need.intent,
    trigger: need.trigger,
    sequence,
    consumers,
    order: consumers.map((c) => c.consumer),
    fulfill_methods: consumers.map((c) => c.fulfill_method),
    dependencies,
    summary,
    metadata: { ...CONSUMER_REFRESH_METADATA },
    status: { ...CONSUMER_REFRESH_STATUS },
    orchestrator: 'learning_engine',
    projection: true,
    execution: false,
    eventBus: false,
    learningRefresh: true,
    consumerRefresh: true,
  }
}
