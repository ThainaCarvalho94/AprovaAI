/**
 * Catálogo canônico do Learning Refresh (PR-USER-05).
 *
 * Ordem: Learning Engine → Dashboard → Study Session → Coach → Review → Practice → Mentor.
 * Somente estrutura; sem fulfill*; sem Event Bus; consumers sem acesso a KS.
 */

import type {
  LearningRefreshNeed,
  LearningRefreshView,
  PipelineStatusView,
  RefreshFlowView,
  RefreshMetadata,
  RefreshSummary,
  RefreshTargetId,
  RefreshTargetView,
} from '../ports/public-types'
import { REFRESH_TARGET_ORDER } from '../ports/public-types'

type TargetMeta = {
  label: string
  role: RefreshTargetView['role']
  public_port: RefreshTargetView['public_port']
}

const TARGET_META: Record<RefreshTargetId, TargetMeta> = {
  learning_engine: {
    label: 'Learning Engine',
    role: 'orchestrator',
    public_port: '@/learning_engine',
  },
  dashboard: {
    label: 'Dashboard',
    role: 'consumer',
    public_port: 'consumer',
  },
  study_session: {
    label: 'Study Session',
    role: 'consumer',
    public_port: 'consumer',
  },
  coach: {
    label: 'Coach',
    role: 'consumer',
    public_port: 'consumer',
  },
  review: {
    label: 'Review',
    role: 'consumer',
    public_port: 'consumer',
  },
  practice: {
    label: 'Practice',
    role: 'consumer',
    public_port: 'consumer',
  },
  mentor: {
    label: 'Mentor',
    role: 'consumer',
    public_port: 'consumer',
  },
}

export const REFRESH_FLOW_CHAIN = [
  'RecommendationsReady',
  'LearningRefreshRequested',
  'learning_engine',
  'refresh_consumers',
] as const

export const LEARNING_REFRESH_STATUS: PipelineStatusView = {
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

export const REFRESH_METADATA: RefreshMetadata = {
  status: 'product-flow-complete',
  phase: 'PR-USER-08',
  projection: true,
  events: true,
  learningRefresh: true,
  consumerRefresh: true,
  execution: false,
  eventBus: false,
  workers: false,
  queues: false,
  contracts_only: true,
}

/** Constrói as 7 RefreshTargetView canônicas (estrutura; sem execução). */
export function buildCanonicalRefreshTargets(): RefreshTargetView[] {
  return REFRESH_TARGET_ORDER.map((target, index) => {
    const meta = TARGET_META[target]
    return {
      target,
      label: meta.label,
      order: index,
      role: meta.role,
      public_port: meta.public_port,
      via_learning_engine: true as const,
      accesses_knowledge_services: false as const,
      executable: false as const,
      refreshed: false as const,
    }
  })
}

export function assertCanonicalRefreshOrder(
  targets: readonly { target: RefreshTargetId }[],
): boolean {
  return (
    targets.length === REFRESH_TARGET_ORDER.length &&
    targets.every((t, i) => t.target === REFRESH_TARGET_ORDER[i])
  )
}

export function buildRefreshFlowView(): RefreshFlowView {
  const targets = buildCanonicalRefreshTargets()
  const order = targets.map((t) => t.target)
  const consumer_targets = order.filter(
    (id): id is Exclude<RefreshTargetId, 'learning_engine'> =>
      id !== 'learning_engine',
  )

  return {
    trigger_event: 'RecommendationsReady',
    refresh_event: 'LearningRefreshRequested',
    orchestrator: 'learning_engine',
    consumer_targets,
    chain: REFRESH_FLOW_CHAIN,
    order,
    order_valid: assertCanonicalRefreshOrder(targets),
    execution: false,
    eventBus: false,
    projection: true,
    events: true,
    learningRefresh: true,
  }
}

function buildSummary(targets: RefreshTargetView[]): RefreshSummary {
  const order_valid = assertCanonicalRefreshOrder(targets)
  const consumers = targets.filter((t) => t.role === 'consumer')
  const consumersOk =
    consumers.length === 6 &&
    consumers.every(
      (c) =>
        c.via_learning_engine === true &&
        c.accesses_knowledge_services === false,
    )

  return {
    target_count: targets.length,
    orchestrator: 'learning_engine',
    learning_engine_sole_orchestrator: true,
    consumers_via_learning_engine: true,
    consumers_access_knowledge_services: false,
    order_valid: order_valid && consumersOk,
    execution: false,
    eventBus: false,
    projection: true,
    events: true,
    learningRefresh: true,
  }
}

export function toLearningRefreshView(
  need: LearningRefreshNeed,
): LearningRefreshView {
  const targets = buildCanonicalRefreshTargets()
  const flow = buildRefreshFlowView()
  const summary = buildSummary(targets)

  return {
    need_intent: need.intent,
    trigger: need.trigger,
    flow,
    targets,
    order: targets.map((t) => t.target),
    summary,
    metadata: { ...REFRESH_METADATA },
    status: { ...LEARNING_REFRESH_STATUS },
    orchestrator: 'learning_engine',
    projection: true,
    execution: false,
    eventBus: false,
    learningRefresh: true,
  }
}
