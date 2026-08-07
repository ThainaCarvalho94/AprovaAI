/**
 * consumer_integration/services/review.consumer — ReviewConsumer.
 *
 * PR-CI-07: fulfill() funcional via Knowledge Services (porta pública).
 * Sem algoritmos novos. Sem regra pedagógica. Sem Search direto.
 * Sem Interpretation direto. Sem imports de intelligence/** · search/** ·
 * foundation/** · repositories · providers.
 *
 * Permitido (porta pública KS): recommendation · derived.summary ·
 * runtime status.
 */

import type {
  KlInterpretationView,
  KlRecommendationView,
  KlSignalBundleView,
} from '@/knowledge_layer'

import type { ConsumerKnowledgeDeps } from '../ports/knowledge-services.port'
import type { ReviewConsumerPort } from '../ports/review-consumer.port'
import type {
  ReviewCapability,
  ReviewConfidenceDto,
  ReviewConsumerView,
  ReviewEvidenceDto,
  ReviewGuidanceDto,
  ReviewNeed,
  ReviewRecommendationDto,
  ReviewRuntimeStatusDto,
  ReviewSummaryDto,
} from '../ports/public-types'

const ALL_CAPABILITIES: readonly ReviewCapability[] = [
  'review_guidance',
  'confidence',
  'recommendations',
  'evidence',
  'summary',
  'runtime_status',
] as const

function resolveCapabilities(need: ReviewNeed): readonly ReviewCapability[] {
  if (need.capabilities && need.capabilities.length > 0) {
    return need.capabilities
  }
  return ALL_CAPABILITIES
}

function wants(
  caps: readonly ReviewCapability[],
  capability: ReviewCapability,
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
      source: 'ReviewConsumer',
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
      source: 'ReviewConsumer',
      structural: true,
      empty_input: true,
    },
  }
}

function mapRecommendations(
  view: KlRecommendationView | null,
): readonly ReviewRecommendationDto[] {
  if (!view || view.empty) return []
  return view.recommendations.map((item) => ({
    recommendation_type: item.recommendation_type,
    recommendation_reason: item.recommendation_reason,
    confidence: item.confidence,
    empty: false,
  }))
}

function mapConfidence(
  recommendations: readonly ReviewRecommendationDto[],
): readonly ReviewConfidenceDto[] {
  return recommendations.map((item) => ({
    empty: false,
    confidence: item.confidence,
    recommendation_type: item.recommendation_type,
  }))
}

function mapReviewGuidance(
  recommendations: readonly ReviewRecommendationDto[],
): readonly ReviewGuidanceDto[] {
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
} | null): ReviewSummaryDto {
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
}): ReviewRuntimeStatusDto {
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

function emptyEvidence(): readonly ReviewEvidenceDto[] {
  return []
}

export function createReviewConsumer(
  deps: ConsumerKnowledgeDeps,
): ReviewConsumerPort {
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
        wants(capabilities, 'review_guidance')
      ) {
        recommendationView = await ks.recommendation.recommend({
          intent: need.intent,
          scope: { workspace_id, scope },
          signal_bundle: emptySignalBundle(workspace_id, scope),
        })
      }

      const mappedRecommendations = mapRecommendations(recommendationView)

      let summary: ReviewSummaryDto = {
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

      const view: ReviewConsumerView = {
        review: wants(capabilities, 'review_guidance')
          ? mapReviewGuidance(mappedRecommendations)
          : [],
        confidence: wants(capabilities, 'confidence')
          ? mapConfidence(mappedRecommendations)
          : [],
        recommendations: wants(capabilities, 'recommendations')
          ? mappedRecommendations
          : [],
        evidence: wants(capabilities, 'evidence') ? emptyEvidence() : [],
        summary: wants(capabilities, 'summary')
          ? summary
          : { summary_id: null, empty: true, citation_anchor_count: 0 },
        runtime_status,
        metadata: {
          wired: true,
          learning_engine: true,
          knowledge_services: true,
          consumer: 'review',
          capabilities,
        },
      }

      return view
    },
  }
}
