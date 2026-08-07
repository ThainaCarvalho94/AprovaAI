/**
 * Contratos estruturais da cadeia Real User Pipeline (PR-USER-02).
 *
 * Validação pura de ordem e portas — zero execução de runtime.
 */

import type { KnowledgeServices } from '@/knowledge_layer'
import type { LearningEngineRuntime } from '@/learning_engine'

import type {
  PipelineStateView,
  PipelineStatusView,
  PipelineStepView,
  ProductFlowNeed,
} from '../ports/public-types'
import { PIPELINE_STEP_ORDER } from '../ports/public-types'
import { ProductFlowError } from './errors'

const STEP_LABELS: Record<(typeof PIPELINE_STEP_ORDER)[number], string> = {
  import: 'Import',
  acquisition: 'Acquisition',
  publication: 'Publication',
  search: 'Search',
  intelligence: 'Intelligence',
  learning_engine: 'Learning Engine',
  consumer_integration: 'Consumer Integration',
  consumers: 'Consumers',
}

const STEP_PORTS: Record<
  (typeof PIPELINE_STEP_ORDER)[number],
  PipelineStepView['public_port']
> = {
  import: '@/knowledge_layer',
  acquisition: '@/knowledge_layer',
  publication: '@/knowledge_layer',
  search: '@/knowledge_layer',
  intelligence: '@/knowledge_layer',
  learning_engine: '@/learning_engine',
  consumer_integration: '@/learning_engine',
  consumers: 'consumer',
}

/** Status estrutural da composição — architecture tests cleanup (PR-USER-08). */
export const CONTRACT_ONLY_STATUS: PipelineStatusView = {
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

/** Verifica superfícies públicas KS sem invocar métodos de pipeline. */
export function hasKnowledgePublicSurfaces(ks: KnowledgeServices): boolean {
  return Boolean(
    ks &&
      typeof ks === 'object' &&
      ks.productPublication &&
      ks.acquisition &&
      ks.search &&
      ks.intelligence &&
      ks.recommendation,
  )
}

/** Verifica superfícies públicas LE sem invocar fulfill*. */
export function hasLearningPublicSurfaces(
  le: LearningEngineRuntime,
): boolean {
  return Boolean(
    le &&
      typeof le === 'object' &&
      typeof le.fulfillDashboard === 'function' &&
      typeof le.fulfillStudySession === 'function' &&
      typeof le.fulfillCoach === 'function' &&
      typeof le.fulfillReview === 'function' &&
      typeof le.fulfillPractice === 'function' &&
      typeof le.fulfillMentor === 'function',
  )
}

export function assertProductFlowNeed(need: ProductFlowNeed): void {
  if (!need || typeof need.intent !== 'string' || need.intent.length === 0) {
    throw new ProductFlowError(
      'INVALID_INPUT',
      'ProductFlowNeed.intent é obrigatório.',
    )
  }
  if (!need.scope?.workspace_id) {
    throw new ProductFlowError(
      'INVALID_INPUT',
      'ProductFlowNeed.scope.workspace_id é obrigatório.',
    )
  }
}

/**
 * Constrói PipelineStateView validando contratos/portas — sem execução.
 */
export function buildPipelineStateView(args: {
  need: ProductFlowNeed
  knowledgeServices: KnowledgeServices
  learningEngine: LearningEngineRuntime
}): PipelineStateView {
  assertProductFlowNeed(args.need)

  const ksOk = hasKnowledgePublicSurfaces(args.knowledgeServices)
  const leOk = hasLearningPublicSurfaces(args.learningEngine)

  if (!ksOk) {
    throw new ProductFlowError(
      'MISSING_PUBLIC_PORT',
      'KnowledgeServices público incompleto para a cadeia Product Flow.',
    )
  }
  if (!leOk) {
    throw new ProductFlowError(
      'MISSING_PUBLIC_PORT',
      'LearningEngine público incompleto para a cadeia Product Flow.',
    )
  }

  const steps: PipelineStepView[] = PIPELINE_STEP_ORDER.map((step) => {
    const viaKs =
      STEP_PORTS[step] === '@/knowledge_layer' ? ksOk : true
    const viaLe =
      STEP_PORTS[step] === '@/learning_engine' ? leOk : true
    const viaConsumer = STEP_PORTS[step] === 'consumer' ? leOk : true

    return {
      step,
      label: STEP_LABELS[step],
      public_port: STEP_PORTS[step],
      executable: false as const,
      contract_valid: viaKs && viaLe && viaConsumer,
    }
  })

  const order_valid =
    steps.length === PIPELINE_STEP_ORDER.length &&
    steps.every((s, i) => s.step === PIPELINE_STEP_ORDER[i]) &&
    steps.every((s) => s.contract_valid)

  return {
    need_intent: args.need.intent,
    steps,
    order_valid,
    execution: false,
    contracts_only: true,
  }
}
