/**
 * knowledge_layer/product_flow/ports/public-types
 *
 * DTOs estruturais da composição Product Flow (PR-USER-02…06).
 * Somente contratos de intenção / projeção / eventos / refresh — sem Aggregates,
 * Repos, bytes, Event Bus payloads implementados ou execução.
 */

import type { ProductFlowMeta } from '../runtime-meta'

/** Cadeia canônica de composição (passos de runtime) — ordem fixa; sem skip. */
export const PIPELINE_STEP_ORDER = [
  'import',
  'acquisition',
  'publication',
  'search',
  'intelligence',
  'learning_engine',
  'consumer_integration',
  'consumers',
] as const

export type PipelineStepId = (typeof PIPELINE_STEP_ORDER)[number]

/**
 * Estados canônicos do produto (USER-01 §5) — projeção E2E PR-USER-03.
 * Ordem fixa; sem skip; sem execução.
 */
export const PIPELINE_STAGE_ORDER = [
  'requested',
  'created',
  'accepted',
  'validated',
  'normalized',
  'extracted',
  'prepared',
  'published',
  'indexed',
  'interpreted',
  'recommended',
  'available_for_learning',
  'consumed',
] as const

export type PipelineStageId = (typeof PIPELINE_STAGE_ORDER)[number]

/**
 * Eventos arquiteturais de composição (USER-01 §6 · PR-USER-04).
 * Ordem canônica fixa; contratos tipados; sem bus / filas / workers.
 */
export const PIPELINE_EVENT_ORDER = [
  'PublicationCompleted',
  'KnowledgeIndexed',
  'InterpretationCompleted',
  'RecommendationsReady',
  'LearningRefreshRequested',
  'DashboardRefreshRequested',
  'StudySessionRefreshRequested',
  'CoachRefreshRequested',
  'ReviewRefreshRequested',
  'PracticeRefreshRequested',
  'MentorRefreshRequested',
  'PipelineFailed',
] as const

export type PipelineEventId = (typeof PIPELINE_EVENT_ORDER)[number]

/**
 * Ordem canônica de Learning Refresh (PR-USER-05).
 * Learning Engine orquestra; consumers só via LE — sem execução.
 */
export const REFRESH_TARGET_ORDER = [
  'learning_engine',
  'dashboard',
  'study_session',
  'coach',
  'review',
  'practice',
  'mentor',
] as const

export type RefreshTargetId = (typeof REFRESH_TARGET_ORDER)[number]

/**
 * Ordem canônica de Consumer Refresh (PR-USER-06).
 * Somente consumers; refresh exclusivo via fulfill* público do LE — sem execução.
 */
export const CONSUMER_REFRESH_SEQUENCE = [
  'dashboard',
  'study_session',
  'coach',
  'review',
  'practice',
  'mentor',
] as const

export type ConsumerRefreshId = (typeof CONSUMER_REFRESH_SEQUENCE)[number]

/** Superfícies públicas fulfill* do Learning Engine (composição; sem invocação). */
export type FulfillPublicMethod =
  | 'fulfillDashboard'
  | 'fulfillStudySession'
  | 'fulfillCoach'
  | 'fulfillReview'
  | 'fulfillPractice'
  | 'fulfillMentor'

export const FULFILL_PUBLIC_METHODS = [
  'fulfillDashboard',
  'fulfillStudySession',
  'fulfillCoach',
  'fulfillReview',
  'fulfillPractice',
  'fulfillMentor',
] as const satisfies readonly FulfillPublicMethod[]

export type ProductFlowScope = {
  workspace_id: string
  user_id: string | null
  scope: string | null
}

/** Intenção de composição ponta a ponta (sem I/O). */
export type ProductFlowNeed = {
  intent: string
  scope: ProductFlowScope
  correlation_ref: string | null
}

/** Intenção de refresh pedagógico (contrato; sem fulfill). */
export type LearningRefreshNeed = {
  intent: string
  scope: ProductFlowScope
  trigger: 'recommendations_ready' | 'manual' | 'pipeline'
  correlation_ref: string | null
}

export type PipelineStepView = {
  step: PipelineStepId
  label: string
  /** Porta pública que a etapa atravessa (null = superfície consumer). */
  public_port: '@/knowledge_layer' | '@/learning_engine' | 'consumer' | null
  /** Sempre false — só validação / projeção. */
  executable: false
  contract_valid: boolean
}

export type PipelineStateView = {
  need_intent: string
  steps: PipelineStepView[]
  order_valid: boolean
  /** Composição nunca executa nesta fase. */
  execution: false
  contracts_only: true
}

/** Status estrutural da composição (PR-USER-08). */
export type PipelineStatusView = {
  status: 'product-flow-complete'
  phase: 'PR-USER-08'
  projection: true
  execution: false
  events: true
  learningRefresh: true
  consumerRefresh: true
  ui: false
  pipeline: true
  knowledgeServices: true
  learningEngine: true
}

/**
 * Estágio projetado do pipeline de produto (USER-01 §5).
 * Não é PipelineStage de Product Publication (queued…).
 */
export type PipelineStageView = {
  stage: PipelineStageId
  label: string
  order: number
  /** Porta pública correlacionada. */
  public_port: '@/knowledge_layer' | '@/learning_engine'
  /** Superfície pública observada (presença; sem chamada funcional). */
  correlating_surface: string
  /** Runtime dono da verdade (correlação; não ownership novo). */
  owning_runtime: string
  projected: true
  executable: false
  completed: boolean
  pending: boolean
  contract_ready: boolean
}

/** Progresso estrutural da projeção — sem avanço real de estado. */
export type PipelineProgressView = {
  total_stages: number
  completed_count: number
  pending_count: number
  current_stage: PipelineStageId
  percent: number
  projection: true
  execution: false
}

/** Resumo canônico da projeção E2E. */
export type PipelineSummary = {
  stage_count: number
  order_valid: boolean
  mandatory_stages_present: boolean
  projection: true
  execution: false
  persistence: false
  events: true
  public_ports_only: true
}

/** View canônica ponta a ponta `requested`…`consumed`. */
export type PipelineProjectionView = {
  need_intent: string
  stages: PipelineStageView[]
  progress: PipelineProgressView
  summary: PipelineSummary
  status: PipelineStatusView
  current_stage: PipelineStageId
  completed_stages: PipelineStageId[]
  pending_stages: PipelineStageId[]
  order_valid: boolean
  projection: true
  execution: false
  persistence: false
  events: true
  ui: false
}

/** Publisher conceitual do evento — sem infraestrutura. */
export type PipelinePublisherView = {
  publisher: string
  label: string
  runtime: string
  public_port: '@/knowledge_layer' | '@/learning_engine' | 'composition'
  /** Sempre false — contrato apenas. */
  executable: false
  emits: false
}

/** Consumer conceitual do evento — sem subscribe/bus. */
export type PipelineConsumerView = {
  consumer: string
  label: string
  runtime: string
  public_port: '@/knowledge_layer' | '@/learning_engine' | 'consumer' | 'composition'
  /** Refresh de consumers só via LE (E-USER-05). */
  via_learning_engine: boolean
  executable: false
  subscribes: false
}

/** Metadata estrutural dos contratos de evento (PR-USER-08). */
export type PipelineEventMetadata = {
  status: 'product-flow-complete'
  phase: 'PR-USER-08'
  contracts_only: true
  execution: false
  eventBus: false
  workers: false
  queues: false
  projection: true
  events: true
  learningRefresh: true
  consumerRefresh: true
}

/** Target estrutural do refresh (LE ou consumer via LE). */
export type RefreshTargetView = {
  target: RefreshTargetId
  label: string
  order: number
  role: 'orchestrator' | 'consumer'
  public_port: '@/learning_engine' | 'consumer'
  /** Refresh de consumers exclusivamente via LE (E-USER-05). */
  via_learning_engine: true
  /** Consumers nunca acessam Knowledge Services. */
  accesses_knowledge_services: false
  executable: false
  /** Sempre false — orquestração estrutural; sem refresh executado. */
  refreshed: false
}

/** Cadeia estrutural RecommendationsReady → LearningRefresh → LE → consumers. */
export type RefreshFlowView = {
  trigger_event: 'RecommendationsReady'
  refresh_event: 'LearningRefreshRequested'
  orchestrator: 'learning_engine'
  consumer_targets: Exclude<RefreshTargetId, 'learning_engine'>[]
  chain: readonly [
    'RecommendationsReady',
    'LearningRefreshRequested',
    'learning_engine',
    'refresh_consumers',
  ]
  order: RefreshTargetId[]
  order_valid: boolean
  execution: false
  eventBus: false
  projection: true
  events: true
  learningRefresh: true
}

/** Resumo estrutural do Learning Refresh. */
export type RefreshSummary = {
  target_count: number
  orchestrator: 'learning_engine'
  learning_engine_sole_orchestrator: true
  consumers_via_learning_engine: true
  consumers_access_knowledge_services: false
  order_valid: boolean
  execution: false
  eventBus: false
  projection: true
  events: true
  learningRefresh: true
}

/** Metadata estrutural da orquestração de Learning Refresh (PR-USER-08). */
export type RefreshMetadata = {
  status: 'product-flow-complete'
  phase: 'PR-USER-08'
  projection: true
  events: true
  learningRefresh: true
  consumerRefresh: true
  execution: false
  eventBus: false
  workers: false
  queues: false
  contracts_only: true
}

/** Target estrutural de um consumer refresh via fulfill* (PR-USER-06). */
export type ConsumerRefreshTarget = {
  consumer: ConsumerRefreshId
  label: string
  order: number
  fulfill_method: FulfillPublicMethod
  /** Refresh exclusivo via Learning Engine (E-USER-05). */
  via_learning_engine: true
  /** Consumers nunca acessam Knowledge Services. */
  accesses_knowledge_services: false
  /** Superfície pública do fulfill* — LE, não KS. */
  public_port: '@/learning_engine'
  executable: false
  /** Sempre false — composição estrutural; sem fulfill executado. */
  refreshed: false
}

/** Sequência estrutural LearningRefreshRequested → LE → fulfill*. */
export type ConsumerRefreshSequence = {
  trigger_event: 'LearningRefreshRequested'
  orchestrator: 'learning_engine'
  sequence: ConsumerRefreshId[]
  fulfill_methods: FulfillPublicMethod[]
  chain: readonly [
    'LearningRefreshRequested',
    'learning_engine',
    'fulfillDashboard',
    'fulfillStudySession',
    'fulfillCoach',
    'fulfillReview',
    'fulfillPractice',
    'fulfillMentor',
  ]
  order_valid: boolean
  fulfillment_only: true
  knowledge_services: false
  execution: false
  eventBus: false
  projection: true
  learningRefresh: true
  consumerRefresh: true
}

/** Resumo estrutural do Consumer Refresh. */
export type ConsumerRefreshSummary = {
  consumer_count: number
  fulfill_method_count: number
  orchestrator: 'learning_engine'
  fulfillment_only: true
  knowledge_services_absent: true
  consumers_via_learning_engine: true
  consumers_access_knowledge_services: false
  order_valid: boolean
  execution: false
  eventBus: false
  projection: true
  learningRefresh: true
  consumerRefresh: true
}

/** Metadata estrutural da composição de Consumer Refresh (PR-USER-08). */
export type ConsumerRefreshMetadata = {
  status: 'product-flow-complete'
  phase: 'PR-USER-08'
  projection: true
  learningRefresh: true
  consumerRefresh: true
  execution: false
  eventBus: false
  workers: false
  queues: false
  contracts_only: true
}

/** Dependências estruturais do Consumer Refresh (sem KS; sem execução). */
export type ConsumerRefreshDependencies = {
  learning_refresh_port: true
  learning_engine: true
  knowledge_services: false
  fulfill_surfaces: FulfillPublicMethod[]
  fulfill_surfaces_present: boolean
  eventBus: false
  execution: false
  consumerRefresh: true
}

/** View canônica do Consumer Refresh — composição estrutural; sem execução. */
export type ConsumerRefreshView = {
  need_intent: string
  trigger: LearningRefreshNeed['trigger']
  sequence: ConsumerRefreshSequence
  consumers: ConsumerRefreshTarget[]
  order: ConsumerRefreshId[]
  fulfill_methods: FulfillPublicMethod[]
  dependencies: ConsumerRefreshDependencies
  summary: ConsumerRefreshSummary
  metadata: ConsumerRefreshMetadata
  status: PipelineStatusView
  orchestrator: 'learning_engine'
  projection: true
  execution: false
  eventBus: false
  learningRefresh: true
  consumerRefresh: true
}

/** View canônica do Learning Refresh — composição estrutural; sem execução. */
export type LearningRefreshView = {
  need_intent: string
  trigger: LearningRefreshNeed['trigger']
  flow: RefreshFlowView
  targets: RefreshTargetView[]
  order: RefreshTargetId[]
  summary: RefreshSummary
  metadata: RefreshMetadata
  status: PipelineStatusView
  orchestrator: 'learning_engine'
  projection: true
  execution: false
  eventBus: false
  learningRefresh: true
}

/** View tipada de um evento arquitetural. */
export type PipelineEventView = {
  event: PipelineEventId
  label: string
  order: number
  /** Estágio USER-01 correlacionado (null = transversal / falha). */
  after_stage: PipelineStageId | null
  publisher: PipelinePublisherView
  consumers: PipelineConsumerView[]
  projected: true
  executable: false
  contracts_only: true
  eventBus: false
}

/** Contrato tipado completo de um evento — sem payload de bus. */
export type PipelineEventContract = {
  event: PipelineEventId
  view: PipelineEventView
  publisher: PipelinePublisherView
  consumers: PipelineConsumerView[]
  metadata: PipelineEventMetadata
  order_valid: boolean
  contracts_only: true
  execution: false
  eventBus: false
  workers: false
}

/** View tipada da metadata de composição. */
export type ProductFlowMetadata = ProductFlowMeta

export const KL_PRODUCT_FLOW_CONTRACTS = {
  area: 'ports' as const,
  phase: 'PR-USER-08' as const,
  status: 'product-flow-complete' as const,
  pipeline: true as const,
  projection: true as const,
  execution: false as const,
  events: true as const,
  learningRefresh: true as const,
  consumerRefresh: true as const,
  ui: false as const,
  knowledgeServices: true as const,
  learningEngine: true as const,
  exposesAggregates: false as const,
  exposesRepositories: false as const,
  exposesAsset: false as const,
  exposesUpload: false as const,
  exposesOcr: false as const,
  exposesInternalRuntimes: false as const,
  exposesEventBus: false as const,
} as const
