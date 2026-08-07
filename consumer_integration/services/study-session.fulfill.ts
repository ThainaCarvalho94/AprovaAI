/**
 * consumer_integration/services/study-session.fulfill — resolução estrutural
 * da Study Session via Knowledge Services (PR-CI-05).
 *
 * Shared por StudySessionConsumer e pela capability Guided Study (G-CI-06).
 * Sem algoritmos novos. Sem regra pedagógica. Sem Search direto.
 * Sem imports de intelligence/** · search/** · foundation/** · repositories.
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
  KnowledgeServices,
} from '@/knowledge_layer'

import type {
  StudySessionAssembledContextDto,
  StudySessionCapability,
  StudySessionConsumerView,
  StudySessionEvidenceDto,
  StudySessionGraphDto,
  StudySessionMissionDto,
  StudySessionNeed,
  StudySessionRecommendationDto,
  StudySessionReviewDto,
  StudySessionRuntimeStatusDto,
  StudySessionSummaryDto,
} from '../ports/public-types'

const STANDARD_CAPABILITIES: readonly StudySessionCapability[] = [
  'mission',
  'assembled_context',
  'recommendations',
  'summary',
  'review',
  'evidence',
  'graph',
  'runtime_status',
] as const

const GUIDED_CAPABILITIES: readonly StudySessionCapability[] = [
  'mission',
  'assembled_context',
  'recommendations',
  'summary',
  'review',
  'evidence',
  'graph',
  'runtime_status',
  'guided_study',
] as const

function resolveMode(need: StudySessionNeed): 'standard' | 'guided' {
  if (need.mode === 'guided') return 'guided'
  if (need.capabilities?.includes('guided_study')) return 'guided'
  return 'standard'
}

function resolveCapabilities(
  need: StudySessionNeed,
  mode: 'standard' | 'guided',
): readonly StudySessionCapability[] {
  if (need.capabilities && need.capabilities.length > 0) {
    if (mode === 'guided' && !need.capabilities.includes('guided_study')) {
      return [...need.capabilities, 'guided_study']
    }
    return need.capabilities
  }
  return mode === 'guided' ? GUIDED_CAPABILITIES : STANDARD_CAPABILITIES
}

function wants(
  caps: readonly StudySessionCapability[],
  capability: StudySessionCapability,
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
      source: 'StudySessionConsumer',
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
      source: 'StudySessionConsumer',
      structural: true,
      empty_input: true,
    },
  }
}

function mapAssembledContext(
  view: KlAssembledContextView | null,
): StudySessionAssembledContextDto {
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
): readonly StudySessionRecommendationDto[] {
  if (!view || view.empty) return []
  return view.recommendations.map((item) => ({
    recommendation_type: item.recommendation_type,
    recommendation_reason: item.recommendation_reason,
    confidence: item.confidence,
    empty: false,
  }))
}

function mapSummary(view: {
  summary_id: string
  empty: boolean
  citation_anchor_ids: readonly string[]
} | null): StudySessionSummaryDto {
  if (!view) {
    return { summary_id: null, empty: true, citation_anchor_count: 0 }
  }
  return {
    summary_id: view.summary_id,
    empty: view.empty,
    citation_anchor_count: view.citation_anchor_ids.length,
  }
}

function mapGraph(view: KlGraphView | null): StudySessionGraphDto {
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
}): StudySessionRuntimeStatusDto {
  return {
    knowledge_services: true,
    recommendation_runtime: status.recommendationRuntime,
    derived_runtime: status.derivedRuntime,
    retrieval_runtime: status.retrievalRuntime,
    /** Context Assembly é superfície pública KS junto com Retrieval. */
    context_runtime: status.retrievalRuntime,
    public_door: status.publicDoor,
    phase: status.phase,
    status: status.status,
  }
}

function emptyMission(session_id: string | null): StudySessionMissionDto {
  return { empty: true, label: null, session_id }
}

function emptyReview(): readonly StudySessionReviewDto[] {
  return []
}

function emptyEvidence(): readonly StudySessionEvidenceDto[] {
  return []
}

/**
 * Resolve StudySessionNeed → StudySessionConsumerView via Knowledge Services.
 * Guided Study = mesmo caminho com mode/capability `guided`.
 */
export async function fulfillStudySessionNeed(
  ks: KnowledgeServices,
  need: StudySessionNeed,
): Promise<StudySessionConsumerView> {
  const mode = resolveMode(need)
  const capabilities = resolveCapabilities(need, mode)
  const workspace_id = need.scope.workspace_id
  const scope = need.scope.scope
  const consumer_profile =
    mode === 'guided' ? 'guided_study' : 'study_session'

  const runtime_status = mapRuntimeStatus(ks.getRuntimeStatus())

  let assembled_context: StudySessionAssembledContextDto = {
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
  if (wants(capabilities, 'recommendations')) {
    recommendationView = await ks.recommendation.recommend({
      intent: need.intent,
      scope: { workspace_id, scope },
      signal_bundle: emptySignalBundle(workspace_id, scope),
    })
  }
  const recommendations = wants(capabilities, 'recommendations')
    ? mapRecommendations(recommendationView)
    : []

  let summary: StudySessionSummaryDto = {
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

  let graph: StudySessionGraphDto = {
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

  const view: StudySessionConsumerView = {
    mission: emptyMission(need.session_id),
    assembled_context: wants(capabilities, 'assembled_context')
      ? assembled_context
      : {
          empty: true,
          document_count: 0,
          chunk_count: 0,
          citation_count: 0,
          consumer_profile: null,
        },
    recommendations,
    summary: wants(capabilities, 'summary')
      ? summary
      : { summary_id: null, empty: true, citation_anchor_count: 0 },
    review: wants(capabilities, 'review') ? emptyReview() : [],
    evidence: wants(capabilities, 'evidence') ? emptyEvidence() : [],
    graph: wants(capabilities, 'graph')
      ? graph
      : { graph_view_id: null, empty: true, relation_key_count: 0 },
    runtime_status,
    metadata: {
      wired: true,
      learning_engine: true,
      knowledge_services: true,
      consumer: 'study_session',
      mode,
      guided_study: mode === 'guided' || wants(capabilities, 'guided_study'),
      session_id: need.session_id,
      capabilities,
    },
  }

  return view
}
