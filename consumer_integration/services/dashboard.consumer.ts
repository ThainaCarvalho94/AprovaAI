/**
 * consumer_integration/services/dashboard.consumer — DashboardConsumer.
 *
 * PR-CI-04: fulfill() funcional via Knowledge Services (porta pública).
 * Sem algoritmos novos. Sem regra pedagógica. Sem imports de
 * intelligence/** · search/** · foundation/** · repositories · providers.
 *
 * Permitido: recommendation · derived.summary · retrieve · runtime status.
 */

import type {
  KlInterpretationView,
  KlRecommendationView,
  KlSignalBundleView,
} from '@/knowledge_layer'

import type { ConsumerKnowledgeDeps } from '../ports/knowledge-services.port'
import type { DashboardConsumerPort } from '../ports/dashboard-consumer.port'
import type {
  DashboardCapability,
  DashboardConsumerNeed,
  DashboardConsumerView,
  DashboardPriorityDto,
  DashboardRecommendationDto,
  DashboardRuntimeStatusDto,
  DashboardSummaryDto,
} from '../ports/public-types'

const ALL_CAPABILITIES: readonly DashboardCapability[] = [
  'mission',
  'recommendations',
  'priorities',
  'progress',
  'pending_reviews',
  'indicators',
  'summary',
  'runtime_status',
] as const

function resolveCapabilities(
  need: DashboardConsumerNeed,
): readonly DashboardCapability[] {
  if (need.capabilities && need.capabilities.length > 0) {
    return need.capabilities
  }
  return ALL_CAPABILITIES
}

function wants(
  caps: readonly DashboardCapability[],
  capability: DashboardCapability,
): boolean {
  return caps.includes(capability)
}

function emptySignalBundle(
  workspace_id: string,
  scope: string | null,
): KlSignalBundleView {
  return {
    evidence: [],
    confidence: [],
    ranking: [],
    priority: [],
    weakness: [],
    review: [],
    scope: { workspace_id, scope },
    empty: true,
    metadata: {
      source: 'DashboardConsumer',
      structural: true,
      empty_input: true,
    },
  }
}

function emptyInterpretation(
  workspace_id: string,
  scope: string | null,
): KlInterpretationView {
  return {
    concepts: [],
    relations: [],
    references: [],
    evidence: [],
    scope: { workspace_id, scope },
    empty: true,
    metadata: {
      source: 'DashboardConsumer',
      structural: true,
      empty_input: true,
    },
  }
}

function mapRecommendations(
  view: KlRecommendationView | null,
): readonly DashboardRecommendationDto[] {
  if (!view || view.empty) return []
  return view.recommendations.map((item) => ({
    recommendation_type: item.recommendation_type,
    recommendation_reason: item.recommendation_reason,
    confidence: item.confidence,
    empty: false,
  }))
}

function mapPrioritiesFromRecommendations(
  recommendations: readonly DashboardRecommendationDto[],
): readonly DashboardPriorityDto[] {
  return recommendations
    .filter((item) => item.recommendation_type === 'prioritize')
    .map((_, index) => ({
      priority_rank: index + 1,
      concept_key: null,
      empty: false,
    }))
}

function mapSummary(view: {
  summary_id: string
  empty: boolean
  citation_anchor_ids: readonly string[]
} | null): DashboardSummaryDto {
  if (!view) {
    return { summary_id: null, empty: true, citation_anchor_count: 0 }
  }
  return {
    summary_id: view.summary_id,
    empty: view.empty,
    citation_anchor_count: view.citation_anchor_ids.length,
  }
}

function mapRuntimeStatus(status: {
  recommendationRuntime: boolean
  derivedRuntime: boolean
  retrievalRuntime: boolean
  publicDoor: string
  phase: string
  status: string
}): DashboardRuntimeStatusDto {
  return {
    knowledge_services: true,
    recommendation_runtime: status.recommendationRuntime,
    derived_runtime: status.derivedRuntime,
    retrieval_runtime: status.retrievalRuntime,
    public_door: status.publicDoor,
    phase: status.phase,
    status: status.status,
  }
}

export function createDashboardConsumer(
  deps: ConsumerKnowledgeDeps,
): DashboardConsumerPort {
  const ks = deps.knowledgeServices

  return {
    async fulfill(need) {
      const capabilities = resolveCapabilities(need)
      const workspace_id = need.scope.workspace_id
      const scope = need.scope.scope

      const runtime_status = mapRuntimeStatus(ks.getRuntimeStatus())

      let recommendationView: KlRecommendationView | null = null
      if (
        wants(capabilities, 'recommendations') ||
        wants(capabilities, 'priorities')
      ) {
        recommendationView = await ks.recommendation.recommend({
          intent: need.intent,
          scope: { workspace_id, scope },
          signal_bundle: emptySignalBundle(workspace_id, scope),
        })
      }

      const mappedRecommendations = mapRecommendations(recommendationView)

      let summary: DashboardSummaryDto = {
        summary_id: null,
        empty: true,
        citation_anchor_count: 0,
      }
      if (wants(capabilities, 'summary')) {
        const summaryView = await ks.derived.summary({
          workspace_id,
          scope,
          interpretation: emptyInterpretation(workspace_id, scope),
          recommendation: recommendationView,
        })
        summary = mapSummary(summaryView)
      }

      const view: DashboardConsumerView = {
        mission: { empty: true, label: null },
        recommendations: wants(capabilities, 'recommendations')
          ? mappedRecommendations
          : [],
        priorities: wants(capabilities, 'priorities')
          ? mapPrioritiesFromRecommendations(mappedRecommendations)
          : [],
        progress: { empty: true },
        pending_reviews: [],
        indicators: { empty: true },
        summary: wants(capabilities, 'summary')
          ? summary
          : { summary_id: null, empty: true, citation_anchor_count: 0 },
        runtime_status,
        metadata: {
          wired: true,
          learning_engine: true,
          knowledge_services: true,
          consumer: 'dashboard',
          capabilities,
        },
      }

      return view
    },
  }
}
