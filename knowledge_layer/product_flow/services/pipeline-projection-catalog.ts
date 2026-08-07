/**
 * Catálogo canônico dos estágios USER-01 §5 (PR-USER-03).
 *
 * Correlação estrutural com portas públicas — sem I/O, sem store,
 * sem chamada funcional a Acquisition / Search / Intelligence / LE.
 */

import type {
  PipelineStageId,
  PipelineStageView,
} from '../ports/public-types'
import { PIPELINE_STAGE_ORDER } from '../ports/public-types'

type StageMeta = {
  label: string
  public_port: PipelineStageView['public_port']
  correlating_surface: string
  owning_runtime: string
}

const STAGE_META: Record<PipelineStageId, StageMeta> = {
  requested: {
    label: 'Requested',
    public_port: '@/knowledge_layer',
    correlating_surface: 'productPublication.import',
    owning_runtime: 'product_publication',
  },
  created: {
    label: 'Created',
    public_port: '@/knowledge_layer',
    correlating_surface: 'productPublication.import',
    owning_runtime: 'product_publication',
  },
  accepted: {
    label: 'Accepted',
    public_port: '@/knowledge_layer',
    correlating_surface: 'acquisition',
    owning_runtime: 'acquisition',
  },
  validated: {
    label: 'Validated',
    public_port: '@/knowledge_layer',
    correlating_surface: 'acquisition',
    owning_runtime: 'acquisition',
  },
  normalized: {
    label: 'Normalized',
    public_port: '@/knowledge_layer',
    correlating_surface: 'acquisition',
    owning_runtime: 'acquisition',
  },
  extracted: {
    label: 'Extracted',
    public_port: '@/knowledge_layer',
    correlating_surface: 'acquisition',
    owning_runtime: 'acquisition',
  },
  prepared: {
    label: 'Prepared',
    public_port: '@/knowledge_layer',
    correlating_surface: 'acquisition',
    owning_runtime: 'acquisition',
  },
  published: {
    label: 'Published',
    public_port: '@/knowledge_layer',
    correlating_surface: 'productPublication.publication',
    owning_runtime: 'product_publication',
  },
  indexed: {
    label: 'Indexed',
    public_port: '@/knowledge_layer',
    correlating_surface: 'search',
    owning_runtime: 'search',
  },
  interpreted: {
    label: 'Interpreted',
    public_port: '@/knowledge_layer',
    correlating_surface: 'intelligence',
    owning_runtime: 'intelligence',
  },
  recommended: {
    label: 'Recommended',
    public_port: '@/knowledge_layer',
    correlating_surface: 'recommendation',
    owning_runtime: 'intelligence',
  },
  available_for_learning: {
    label: 'Available for Learning',
    public_port: '@/learning_engine',
    correlating_surface: 'learningEngine',
    owning_runtime: 'learning_engine',
  },
  consumed: {
    label: 'Consumed',
    public_port: '@/learning_engine',
    correlating_surface: 'learningEngine.fulfill*',
    owning_runtime: 'learning_engine',
  },
}

/**
 * Constrói as 13 PipelineStageView canônicas.
 * Sem execução: nenhum estágio é completed; todos pendentes a partir de requested.
 */
export function buildCanonicalStageViews(args: {
  contractReady: boolean
}): PipelineStageView[] {
  return PIPELINE_STAGE_ORDER.map((stage, index) => {
    const meta = STAGE_META[stage]
    return {
      stage,
      label: meta.label,
      order: index,
      public_port: meta.public_port,
      correlating_surface: meta.correlating_surface,
      owning_runtime: meta.owning_runtime,
      projected: true as const,
      executable: false as const,
      completed: false,
      pending: true,
      contract_ready: args.contractReady,
    }
  })
}

export function assertCanonicalStageOrder(
  stages: readonly { stage: PipelineStageId }[],
): boolean {
  return (
    stages.length === PIPELINE_STAGE_ORDER.length &&
    stages.every((s, i) => s.stage === PIPELINE_STAGE_ORDER[i])
  )
}
