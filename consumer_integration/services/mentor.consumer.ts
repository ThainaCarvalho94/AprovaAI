/**
 * consumer_integration/services/mentor.consumer — MentorConsumer.
 *
 * PR-CI-09: fulfill() funcional via Knowledge Services (porta pública).
 * Sem algoritmos novos. Sem regra pedagógica. Sem Search direto.
 * Sem Interpretation direto. Sem imports de intelligence/** · search/** ·
 * foundation/** · repositories · providers.
 *
 * Permitido (porta pública KS): retrieval · context · recommendation ·
 * derived.summary · derived.graph · runtime status.
 */

import type {
  KlAssembledContextView,
  KlGraphView,
  KlInterpretationView,
  KlRecommendationView,
  KlSignalBundleView,
} from '@/knowledge_layer'

import type { ConsumerKnowledgeDeps } from '../ports/knowledge-services.port'
import type { MentorConsumerPort } from '../ports/mentor-consumer.port'
import type {
  MentorAssembledContextDto,
  MentorCapability,
  MentorConfidenceDto,
  MentorConsumerView,
  MentorEvidenceDto,
  MentorGraphDto,
  MentorNeed,
  MentorPriorityDto,
  MentorRecommendationDto,
  MentorReviewDto,
  MentorRuntimeStatusDto,
  MentorSummaryDto,
  MentorWeaknessDto,
} from '../ports/public-types'

const ALL_CAPABILITIES: readonly MentorCapability[] = [
  'assembled_context',
  'recommendations',
  'evidence',
  'graph',
  'summary',
  'runtime_status',
  'confidence',
  'priority',
  'weakness',
  'review',
] as const

function resolveCapabilities(need: MentorNeed): readonly MentorCapability[] {
  if (need.capabilities && need.capabilities.length > 0) {
    return need.capabilities
  }
  return ALL_CAPABILITIES
}

function wants(
  caps: readonly MentorCapability[],
  capability: MentorCapability,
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
      source: 'MentorConsumer',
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
      source: 'MentorConsumer',
      structural: true,
      empty_input: true,
    },
  }
}

function mapAssembledContext(
  view: KlAssembledContextView | null,
): MentorAssembledContextDto {
  if (!view) {
    return {
      empty: true,
      document_count: 0,
      chunk_count: 0,
      citation_count: 0,
      consumer_profile: null,
    }
  }
  return {
    empty: view.empty,
    document_count: view.documents.length,
    chunk_count: view.chunks.length,
    citation_count: view.citations.length,
    consumer_profile: view.consumer_profile,
  }
}

function mapRecommendations(
  view: KlRecommendationView | null,
): readonly MentorRecommendationDto[] {
  if (!view || view.empty) return []
  return view.recommendations.map((item) => ({
    recommendation_type: item.recommendation_type,
    recommendation_reason: item.recommendation_reason,
    confidence: item.confidence,
    empty: false,
  }))
}

function mapConfidence(
  recommendations: readonly MentorRecommendationDto[],
): readonly MentorConfidenceDto[] {
  return recommendations.map((item) => ({
    empty: false,
    confidence: item.confidence,
    recommendation_type: item.recommendation_type,
  }))
}

function mapPriority(
  recommendations: readonly MentorRecommendationDto[],
): readonly MentorPriorityDto[] {
  return recommendations
    .filter((item) => item.recommendation_type === 'prioritize')
    .map((_, index) => ({
      priority_rank: index + 1,
      concept_key: null,
      empty: false,
    }))
}

function mapReviewGuidance(
  recommendations: readonly MentorRecommendationDto[],
): readonly MentorReviewDto[] {
  return recommendations.map((item, index) => ({
    empty: false,
    review_key: `review-${index + 1}`,
    guidance: item.recommendation_reason,
    recommendation_type: item.recommendation_type,
  }))
}

function mapSummary(view: {
  summary_id: string
  empty: boolean
  citation_anchor_ids: readonly string[]
} | null): MentorSummaryDto {
  if (!view) {
    return { summary_id: null, empty: true, citation_anchor_count: 0 }
  }
  return {
    summary_id: view.summary_id,
    empty: view.empty,
    citation_anchor_count: view.citation_anchor_ids.length,
  }
}

function mapGraph(view: KlGraphView | null): MentorGraphDto {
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
}): MentorRuntimeStatusDto {
  return {
    knowledge_services: true,
    recommendation_runtime: status.recommendationRuntime,
    derived_runtime: status.derivedRuntime,
    retrieval_runtime: status.retrievalRuntime,
    context_runtime: status.retrievalRuntime,
    public_door: status.publicDoor,
    phase: status.phase,
    status: status.status,
  }
}

function emptyEvidence(): readonly MentorEvidenceDto[] {
  return []
}

function emptyWeakness(): readonly MentorWeaknessDto[] {
  return []
}

export function createMentorConsumer(
  deps: ConsumerKnowledgeDeps,
): MentorConsumerPort {
  const ks = deps.knowledgeServices

  return {
    async fulfill(need) {
      const capabilities = resolveCapabilities(need)
      const workspace_id = need.scope.workspace_id
      const scope = need.scope.scope
      const consumer_profile = 'mentor_ai'

      const runtime_status = mapRuntimeStatus(ks.getRuntimeStatus())

      let assembled_context: MentorAssembledContextDto = {
        empty: true,
        document_count: 0,
        chunk_count: 0,
        citation_count: 0,
        consumer_profile: null,
      }
      if (wants(capabilities, 'assembled_context')) {
        const retrieval_set = await ks.retrieval.retrieve({
          need: need.intent,
          scope: { workspace_id, scope },
        })
        const assembled = await ks.context.assembleContext({
          need: need.intent,
          scope: { workspace_id, scope },
          retrieval_set,
          consumer_profile,
        })
        assembled_context = mapAssembledContext(assembled)
      }

      let recommendationView: KlRecommendationView | null = null
      if (
        wants(capabilities, 'recommendations') ||
        wants(capabilities, 'confidence') ||
        wants(capabilities, 'priority') ||
        wants(capabilities, 'review')
      ) {
        recommendationView = await ks.recommendation.recommend({
          intent: need.intent,
          scope: { workspace_id, scope },
          signal_bundle: emptySignalBundle(workspace_id, scope),
        })
      }

      const mappedRecommendations = mapRecommendations(recommendationView)

      let summary: MentorSummaryDto = {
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

      let graph: MentorGraphDto = {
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

      const view: MentorConsumerView = {
        assembled_context: wants(capabilities, 'assembled_context')
          ? assembled_context
          : {
              empty: true,
              document_count: 0,
              chunk_count: 0,
              citation_count: 0,
              consumer_profile: null,
            },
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
        review: wants(capabilities, 'review')
          ? mapReviewGuidance(mappedRecommendations)
          : [],
        runtime_status,
        metadata: {
          wired: true,
          learning_engine: true,
          knowledge_services: true,
          consumer: 'mentor',
          capabilities,
        },
      }

      return view
    },
  }
}
