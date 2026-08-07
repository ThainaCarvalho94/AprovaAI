/**
 * consumer_integration/services/coach.consumer — CoachConsumer.
 *
 * PR-CI-06: fulfill() funcional via Knowledge Services (porta pública).
 * Sem algoritmos novos. Sem regra pedagógica. Sem Search direto.
 * Sem Interpretation direto. Sem imports de intelligence/** · search/** ·
 * foundation/** · repositories · providers.
 *
 * Permitido (porta pública KS): recommendation · derived.summary ·
 * derived.graph · runtime status.
 */

import type {
  KlInterpretationView,
  KlRecommendationView,
  KlSignalBundleView,
  KlGraphView,
} from '@/knowledge_layer'

import type { ConsumerKnowledgeDeps } from '../ports/knowledge-services.port'
import type { CoachConsumerPort } from '../ports/coach-consumer.port'
import type {
  CoachCapability,
  CoachConfidenceDto,
  CoachConsumerView,
  CoachEvidenceDto,
  CoachGraphDto,
  CoachNeed,
  CoachPriorityDto,
  CoachRecommendationDto,
  CoachRuntimeStatusDto,
  CoachSummaryDto,
  CoachWeaknessDto,
} from '../ports/public-types'

const ALL_CAPABILITIES: readonly CoachCapability[] = [
  'recommendations',
  'evidence',
  'graph',
  'summary',
  'runtime_status',
  'confidence',
  'priority',
  'weakness',
] as const

function resolveCapabilities(need: CoachNeed): readonly CoachCapability[] {
  if (need.capabilities && need.capabilities.length > 0) {
    return need.capabilities
  }
  return ALL_CAPABILITIES
}

function wants(
  caps: readonly CoachCapability[],
  capability: CoachCapability,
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
      source: 'CoachConsumer',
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
      source: 'CoachConsumer',
      structural: true,
      empty_input: true,
    },
  }
}

function mapRecommendations(
  view: KlRecommendationView | null,
): readonly CoachRecommendationDto[] {
  if (!view || view.empty) return []
  return view.recommendations.map((item) => ({
    recommendation_type: item.recommendation_type,
    recommendation_reason: item.recommendation_reason,
    confidence: item.confidence,
    empty: false,
  }))
}

function mapConfidence(
  recommendations: readonly CoachRecommendationDto[],
): readonly CoachConfidenceDto[] {
  return recommendations.map((item) => ({
    empty: false,
    confidence: item.confidence,
    recommendation_type: item.recommendation_type,
  }))
}

function mapPriority(
  recommendations: readonly CoachRecommendationDto[],
): readonly CoachPriorityDto[] {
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
} | null): CoachSummaryDto {
  if (!view) {
    return { summary_id: null, empty: true, citation_anchor_count: 0 }
  }
  return {
    summary_id: view.summary_id,
    empty: view.empty,
    citation_anchor_count: view.citation_anchor_ids.length,
  }
}

function mapGraph(view: KlGraphView | null): CoachGraphDto {
  if (!view) {
    return { graph_view_id: null, empty: true, relation_key_count: 0 }
  }
  return {
    graph_view_id: view.graph_view_id,
    empty: view.empty,
    relation_key_count: view.relation_keys.length,
  }
}

function mapRuntimeStatus(status: {
  recommendationRuntime: boolean
  derivedRuntime: boolean
  retrievalRuntime: boolean
  publicDoor: string
  phase: string
  status: string
}): CoachRuntimeStatusDto {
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

function emptyEvidence(): readonly CoachEvidenceDto[] {
  return []
}

function emptyWeakness(): readonly CoachWeaknessDto[] {
  return []
}

export function createCoachConsumer(
  deps: ConsumerKnowledgeDeps,
): CoachConsumerPort {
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
        wants(capabilities, 'confidence') ||
        wants(capabilities, 'priority')
      ) {
        recommendationView = await ks.recommendation.recommend({
          intent: need.intent,
          scope: { workspace_id, scope },
          signal_bundle: emptySignalBundle(workspace_id, scope),
        })
      }

      const mappedRecommendations = mapRecommendations(recommendationView)

      let summary: CoachSummaryDto = {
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

      let graph: CoachGraphDto = {
        graph_view_id: null,
        empty: true,
        relation_key_count: 0,
      }
      if (wants(capabilities, 'graph')) {
        const graphView = await ks.derived.graph({
          workspace_id,
          scope,
          interpretation: emptyInterpretation(workspace_id, scope),
          recommendation: recommendationView,
        })
        graph = mapGraph(graphView)
      }

      const view: CoachConsumerView = {
        recommendations: wants(capabilities, 'recommendations')
          ? mappedRecommendations
          : [],
        evidence: wants(capabilities, 'evidence') ? emptyEvidence() : [],
        graph: wants(capabilities, 'graph')
          ? graph
          : { graph_view_id: null, empty: true, relation_key_count: 0 },
        summary: wants(capabilities, 'summary')
          ? summary
          : { summary_id: null, empty: true, citation_anchor_count: 0 },
        confidence: wants(capabilities, 'confidence')
          ? mapConfidence(mappedRecommendations)
          : [],
        priority: wants(capabilities, 'priority')
          ? mapPriority(mappedRecommendations)
          : [],
        weakness: wants(capabilities, 'weakness') ? emptyWeakness() : [],
        runtime_status,
        metadata: {
          wired: true,
          learning_engine: true,
          knowledge_services: true,
          consumer: 'coach',
          capabilities,
        },
      }

      return view
    },
  }
}
