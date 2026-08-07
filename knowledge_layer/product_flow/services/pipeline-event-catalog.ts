/**
 * Catálogo canônico dos eventos USER-01 §6 (PR-USER-04).
 *
 * Publishers/consumers conceituais — sem emit, subscribe, bus, filas ou workers.
 */

import type {
  PipelineConsumerView,
  PipelineEventId,
  PipelineEventMetadata,
  PipelineEventView,
  PipelinePublisherView,
  PipelineStageId,
} from '../ports/public-types'
import { PIPELINE_EVENT_ORDER } from '../ports/public-types'

type EventMeta = {
  label: string
  after_stage: PipelineStageId | null
  publisher: Omit<PipelinePublisherView, 'executable' | 'emits'>
  consumers: Array<Omit<PipelineConsumerView, 'executable' | 'subscribes'>>
}

function publisher(
  partial: Omit<PipelinePublisherView, 'executable' | 'emits'>,
): PipelinePublisherView {
  return { ...partial, executable: false as const, emits: false as const }
}

function consumer(
  partial: Omit<PipelineConsumerView, 'executable' | 'subscribes'>,
): PipelineConsumerView {
  return {
    ...partial,
    executable: false as const,
    subscribes: false as const,
  }
}

const EVENT_META: Record<PipelineEventId, EventMeta> = {
  PublicationCompleted: {
    label: 'Publication Completed',
    after_stage: 'published',
    publisher: {
      publisher: 'product_publication',
      label: 'Product Publication',
      runtime: 'product_publication',
      public_port: '@/knowledge_layer',
    },
    consumers: [
      {
        consumer: 'search',
        label: 'Search',
        runtime: 'search',
        public_port: '@/knowledge_layer',
        via_learning_engine: false,
      },
    ],
  },
  KnowledgeIndexed: {
    label: 'Knowledge Indexed',
    after_stage: 'indexed',
    publisher: {
      publisher: 'search',
      label: 'Search',
      runtime: 'search',
      public_port: '@/knowledge_layer',
    },
    consumers: [
      {
        consumer: 'intelligence',
        label: 'Intelligence',
        runtime: 'intelligence',
        public_port: '@/knowledge_layer',
        via_learning_engine: false,
      },
    ],
  },
  InterpretationCompleted: {
    label: 'Interpretation Completed',
    after_stage: 'interpreted',
    publisher: {
      publisher: 'intelligence',
      label: 'Intelligence',
      runtime: 'intelligence',
      public_port: '@/knowledge_layer',
    },
    consumers: [
      {
        consumer: 'recommendation',
        label: 'Recommendation',
        runtime: 'intelligence',
        public_port: '@/knowledge_layer',
        via_learning_engine: false,
      },
    ],
  },
  RecommendationsReady: {
    label: 'Recommendations Ready',
    after_stage: 'recommended',
    publisher: {
      publisher: 'recommendation',
      label: 'Recommendation',
      runtime: 'intelligence',
      public_port: '@/knowledge_layer',
    },
    consumers: [
      {
        consumer: 'learning_engine',
        label: 'Learning Engine',
        runtime: 'learning_engine',
        public_port: '@/learning_engine',
        via_learning_engine: true,
      },
    ],
  },
  LearningRefreshRequested: {
    label: 'Learning Refresh Requested',
    after_stage: 'available_for_learning',
    publisher: {
      publisher: 'product_flow',
      label: 'Product Flow Composition',
      runtime: 'product_flow',
      public_port: 'composition',
    },
    consumers: [
      {
        consumer: 'learning_engine',
        label: 'Learning Engine',
        runtime: 'learning_engine',
        public_port: '@/learning_engine',
        via_learning_engine: true,
      },
    ],
  },
  DashboardRefreshRequested: {
    label: 'Dashboard Refresh Requested',
    after_stage: 'consumed',
    publisher: {
      publisher: 'learning_engine',
      label: 'Learning Engine',
      runtime: 'learning_engine',
      public_port: '@/learning_engine',
    },
    consumers: [
      {
        consumer: 'dashboard',
        label: 'Dashboard Consumer',
        runtime: 'consumer',
        public_port: 'consumer',
        via_learning_engine: true,
      },
    ],
  },
  StudySessionRefreshRequested: {
    label: 'Study Session Refresh Requested',
    after_stage: 'consumed',
    publisher: {
      publisher: 'learning_engine',
      label: 'Learning Engine',
      runtime: 'learning_engine',
      public_port: '@/learning_engine',
    },
    consumers: [
      {
        consumer: 'study_session',
        label: 'Study Session Consumer',
        runtime: 'consumer',
        public_port: 'consumer',
        via_learning_engine: true,
      },
    ],
  },
  CoachRefreshRequested: {
    label: 'Coach Refresh Requested',
    after_stage: 'consumed',
    publisher: {
      publisher: 'learning_engine',
      label: 'Learning Engine',
      runtime: 'learning_engine',
      public_port: '@/learning_engine',
    },
    consumers: [
      {
        consumer: 'coach',
        label: 'Coach Consumer',
        runtime: 'consumer',
        public_port: 'consumer',
        via_learning_engine: true,
      },
    ],
  },
  ReviewRefreshRequested: {
    label: 'Review Refresh Requested',
    after_stage: 'consumed',
    publisher: {
      publisher: 'learning_engine',
      label: 'Learning Engine',
      runtime: 'learning_engine',
      public_port: '@/learning_engine',
    },
    consumers: [
      {
        consumer: 'review',
        label: 'Review Consumer',
        runtime: 'consumer',
        public_port: 'consumer',
        via_learning_engine: true,
      },
    ],
  },
  PracticeRefreshRequested: {
    label: 'Practice Refresh Requested',
    after_stage: 'consumed',
    publisher: {
      publisher: 'learning_engine',
      label: 'Learning Engine',
      runtime: 'learning_engine',
      public_port: '@/learning_engine',
    },
    consumers: [
      {
        consumer: 'practice',
        label: 'Practice Consumer',
        runtime: 'consumer',
        public_port: 'consumer',
        via_learning_engine: true,
      },
    ],
  },
  MentorRefreshRequested: {
    label: 'Mentor Refresh Requested',
    after_stage: 'consumed',
    publisher: {
      publisher: 'learning_engine',
      label: 'Learning Engine',
      runtime: 'learning_engine',
      public_port: '@/learning_engine',
    },
    consumers: [
      {
        consumer: 'mentor',
        label: 'Mentor Consumer',
        runtime: 'consumer',
        public_port: 'consumer',
        via_learning_engine: true,
      },
    ],
  },
  PipelineFailed: {
    label: 'Pipeline Failed',
    after_stage: null,
    publisher: {
      publisher: 'product_flow',
      label: 'Product Flow Composition',
      runtime: 'product_flow',
      public_port: 'composition',
    },
    consumers: [
      {
        consumer: 'product_monitoring',
        label: 'Product Monitoring / History',
        runtime: 'product_publication',
        public_port: '@/knowledge_layer',
        via_learning_engine: false,
      },
    ],
  },
}

export const PIPELINE_EVENT_METADATA: PipelineEventMetadata = {
  status: 'product-flow-complete',
  phase: 'PR-USER-08',
  contracts_only: true,
  execution: false,
  eventBus: false,
  workers: false,
  queues: false,
  projection: true,
  events: true,
  learningRefresh: true,
  consumerRefresh: true,
}

/** Constrói as 12 PipelineEventView canônicas (contratos; sem execução). */
export function buildCanonicalEventViews(): PipelineEventView[] {
  return PIPELINE_EVENT_ORDER.map((event, index) => {
    const meta = EVENT_META[event]
    return {
      event,
      label: meta.label,
      order: index,
      after_stage: meta.after_stage,
      publisher: publisher(meta.publisher),
      consumers: meta.consumers.map(consumer),
      projected: true as const,
      executable: false as const,
      contracts_only: true as const,
      eventBus: false as const,
    }
  })
}

export function assertCanonicalEventOrder(
  events: readonly { event: PipelineEventId }[],
): boolean {
  return (
    events.length === PIPELINE_EVENT_ORDER.length &&
    events.every((e, i) => e.event === PIPELINE_EVENT_ORDER[i])
  )
}

/** E-USER-03 / E-USER-04 — precedência estrutural no catálogo. */
export function assertEventPrecedence(
  events: readonly { event: PipelineEventId }[],
): boolean {
  const idx = (id: PipelineEventId) =>
    events.findIndex((e) => e.event === id)
  const pub = idx('PublicationCompleted')
  const indexed = idx('KnowledgeIndexed')
  const ready = idx('RecommendationsReady')
  const refresh = idx('LearningRefreshRequested')
  return (
    pub >= 0 &&
    indexed >= 0 &&
    ready >= 0 &&
    refresh >= 0 &&
    pub < indexed &&
    ready < refresh
  )
}

export function isPipelineEventId(value: string): value is PipelineEventId {
  return (PIPELINE_EVENT_ORDER as readonly string[]).includes(value)
}
