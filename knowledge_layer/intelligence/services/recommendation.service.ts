/**
 * knowledge_layer/intelligence/services/recommendation.service — RecommendationService.
 *
 * PR-INT-07: Recommendation Runtime.
 *
 * Pipeline: KlSignalBundleView
 *   → evaluateSignals()
 *   → buildRecommendations()
 *   → KlRecommendationView
 *
 * Consome exclusivamente KlSignalBundleView.
 * Nunca acessa Assembled Context · Retrieval · Search · kl_core · kl_search.
 * Não altera estado · não modifica Foundation/Search · não persiste Outcomes.
 * Sem IA · sem Learning Engine · sem Mentor AI · sem linguagem natural.
 */

import type { RecommendationStrategyProvider } from '../internal/recommendation-strategy.provider'
import { createStructuralRecommendationStrategy } from '../internal/recommendation-strategy.provider'
import type { RecommendationServicePort } from '../ports/recommendation.port'
import type {
  KlConfidenceBand,
  KlIntelligenceScope,
  KlRecommendationItem,
  KlRecommendationNeed,
  KlRecommendationReason,
  KlRecommendationType,
  KlRecommendationView,
  KlSignalBundleView,
  KlSignalEvaluation,
  KlWeaknessKind,
} from '../ports/public-types'
import { invalidSignalBundle, scopeMismatch } from './errors'

export type RecommendationServiceDeps = {
  /** Contrato de extensão futura — sem IA; default estrutural. */
  strategy?: RecommendationStrategyProvider
}

const TYPE_ORDER: readonly KlRecommendationType[] = [
  'prioritize',
  'address_weakness',
  'reinforce',
  'follow_ranking',
  'improve_grounding',
] as const

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function normalizeScope(
  scope: KlIntelligenceScope | { workspace_id: string; scope: string | null },
): KlIntelligenceScope {
  return {
    workspace_id: scope.workspace_id,
    scope: scope.scope ?? null,
  }
}

function assertValidSignalBundle(
  bundle: unknown,
): asserts bundle is KlSignalBundleView {
  if (!isObject(bundle)) {
    invalidSignalBundle('recommendation', 'valor ausente ou não-objeto')
  }
  if (!Array.isArray(bundle.evidence)) {
    invalidSignalBundle('recommendation', 'evidence deve ser array')
  }
  if (!Array.isArray(bundle.confidence)) {
    invalidSignalBundle('recommendation', 'confidence deve ser array')
  }
  if (!Array.isArray(bundle.ranking)) {
    invalidSignalBundle('recommendation', 'ranking deve ser array')
  }
  if (!Array.isArray(bundle.priority)) {
    invalidSignalBundle('recommendation', 'priority deve ser array')
  }
  if (!Array.isArray(bundle.weakness)) {
    invalidSignalBundle('recommendation', 'weakness deve ser array')
  }
  if (!Array.isArray(bundle.review)) {
    invalidSignalBundle('recommendation', 'review deve ser array')
  }
  if (
    !isObject(bundle.scope) ||
    typeof bundle.scope.workspace_id !== 'string'
  ) {
    invalidSignalBundle('recommendation', 'scope.workspace_id obrigatório')
  }
  if (typeof bundle.empty !== 'boolean') {
    invalidSignalBundle('recommendation', 'empty deve ser boolean')
  }
}

function resolveConfidenceBand(bundle: KlSignalBundleView): KlConfidenceBand {
  if (bundle.confidence.length === 0) {
    return bundle.empty ? 'none' : 'low'
  }
  return bundle.confidence[0]!.band
}

function weaknessReason(kind: KlWeaknessKind): KlRecommendationReason {
  switch (kind) {
    case 'missing_evidence':
      return 'weakness_missing_evidence'
    case 'missing_anchor':
      return 'weakness_missing_anchor'
    case 'ungrounded_reference':
      return 'weakness_ungrounded_reference'
    case 'sparse_relations':
      return 'weakness_sparse_relations'
    default: {
      const _exhaustive: never = kind
      return _exhaustive
    }
  }
}

function sortRecommendations(
  items: readonly KlRecommendationItem[],
): KlRecommendationItem[] {
  return [...items].sort((a, b) => {
    const typeDelta =
      TYPE_ORDER.indexOf(a.recommendation_type) -
      TYPE_ORDER.indexOf(b.recommendation_type)
    if (typeDelta !== 0) return typeDelta
    const reasonDelta = a.recommendation_reason.localeCompare(
      b.recommendation_reason,
    )
    if (reasonDelta !== 0) return reasonDelta
    const aKey = a.supporting_signals[0] ?? ''
    const bKey = b.supporting_signals[0] ?? ''
    return aKey.localeCompare(bKey)
  })
}

function buildStructuralRecommendations(
  evaluation: KlSignalEvaluation,
  bundle: KlSignalBundleView,
): KlRecommendationItem[] {
  const items: KlRecommendationItem[] = []
  const band = evaluation.confidence_band

  if (evaluation.empty) {
    return []
  }

  for (const signal of bundle.priority) {
    items.push({
      recommendation_type: 'prioritize',
      recommendation_reason: 'priority_signal',
      supporting_signals: [signal.signal_key],
      confidence: band,
      metadata: {
        concept_key: signal.concept_key,
        priority_rank: signal.priority_rank,
        document_id: signal.document_id,
        version_id: signal.version_id,
        structural: true,
        ai: false,
      },
    })
  }

  for (const signal of bundle.weakness) {
    items.push({
      recommendation_type: 'address_weakness',
      recommendation_reason: weaknessReason(signal.kind),
      supporting_signals: [signal.signal_key],
      confidence: band,
      metadata: {
        weakness_key: signal.weakness_key,
        kind: signal.kind,
        concept_key: signal.concept_key,
        anchors: signal.anchors,
        structural: true,
        ai: false,
      },
    })
  }

  for (const signal of bundle.review) {
    items.push({
      recommendation_type: 'reinforce',
      recommendation_reason: 'review_signal',
      supporting_signals: [signal.signal_key],
      confidence: band,
      metadata: {
        review_key: signal.review_key,
        concept_key: signal.concept_key,
        document_id: signal.document_id,
        version_id: signal.version_id,
        anchors: signal.anchors,
        structural: true,
        ai: false,
      },
    })
  }

  for (const signal of bundle.ranking) {
    if (signal.rank !== 1) continue
    items.push({
      recommendation_type: 'follow_ranking',
      recommendation_reason: 'ranking_signal',
      supporting_signals: [signal.signal_key],
      confidence: band,
      metadata: {
        rank: signal.rank,
        concept_key: signal.concept_key,
        document_id: signal.document_id,
        version_id: signal.version_id,
        structural: true,
        ai: false,
      },
    })
  }

  if (band === 'low' || band === 'none') {
    const supporting = [
      ...bundle.confidence.map((c) => c.signal_key),
      ...evaluation.evidence_keys.slice(0, 3),
    ]
    items.push({
      recommendation_type: 'improve_grounding',
      recommendation_reason:
        band === 'none' ? 'confidence_none' : 'confidence_low',
      supporting_signals: supporting,
      confidence: band,
      metadata: {
        confidence_band: band,
        structural: true,
        ai: false,
      },
    })
  }

  return sortRecommendations(items)
}

export function createRecommendationService(
  deps: RecommendationServiceDeps = {},
): RecommendationServicePort {
  const strategy =
    deps.strategy ?? createStructuralRecommendationStrategy()

  function evaluateSignals(bundle: KlSignalBundleView): KlSignalEvaluation {
    assertValidSignalBundle(bundle)
    const scope = normalizeScope(bundle.scope)
    const confidence_band = resolveConfidenceBand(bundle)

    return {
      scope,
      empty: bundle.empty,
      priority_keys: bundle.priority.map((s) => s.signal_key),
      weakness_keys: bundle.weakness.map((s) => s.signal_key),
      review_keys: bundle.review.map((s) => s.signal_key),
      ranking_keys: bundle.ranking.map((s) => s.signal_key),
      evidence_keys: bundle.evidence.map((s) => s.signal_key),
      confidence_band,
      family_counts: {
        evidence: bundle.evidence.length,
        confidence: bundle.confidence.length,
        ranking: bundle.ranking.length,
        priority: bundle.priority.length,
        weakness: bundle.weakness.length,
        review: bundle.review.length,
      },
      metadata: {
        source: 'KlSignalBundleView',
        strategy_id: strategy.strategy_id,
        strategy_kind: strategy.kind,
        ai: false,
        learning_engine: false,
        mentor_ai: false,
        recommendation: true,
      },
    }
  }

  function buildRecommendations(
    evaluation: KlSignalEvaluation,
    need: KlRecommendationNeed,
  ): KlRecommendationView {
    assertValidSignalBundle(need.signal_bundle)
    const needScope = normalizeScope(need.scope)
    const evalScope = normalizeScope(evaluation.scope)

    if (needScope.workspace_id !== evalScope.workspace_id) {
      scopeMismatch(
        'buildRecommendations',
        needScope.workspace_id,
        evalScope.workspace_id,
      )
    }

    const fromStrategy = strategy.buildRecommendations?.(evaluation, need)
    const recommendations = sortRecommendations(
      fromStrategy ??
        buildStructuralRecommendations(evaluation, need.signal_bundle),
    )

    return {
      recommendations,
      scope: needScope,
      empty: recommendations.length === 0,
      metadata: {
        source: 'KlSignalBundleView',
        intent: need.intent,
        strategy_id: strategy.strategy_id,
        strategy_kind: strategy.kind,
        recommendation_count: recommendations.length,
        family_counts: evaluation.family_counts,
        confidence_band: evaluation.confidence_band,
        ai: false,
        learning_engine: false,
        mentor_ai: false,
        natural_language: false,
        persists_outcomes: false,
      },
    }
  }

  return {
    evaluateSignals,
    buildRecommendations,
    async recommend(
      need: KlRecommendationNeed,
    ): Promise<KlRecommendationView> {
      if (!isObject(need as unknown)) {
        invalidSignalBundle('recommend', 'need ausente ou não-objeto')
      }
      if (typeof need.intent !== 'string') {
        invalidSignalBundle('recommend', 'intent deve ser string')
      }
      if (
        !isObject(need.scope) ||
        typeof need.scope.workspace_id !== 'string'
      ) {
        invalidSignalBundle('recommend', 'scope.workspace_id obrigatório')
      }
      if (!('signal_bundle' in need) || need.signal_bundle == null) {
        invalidSignalBundle(
          'recommend',
          'signal_bundle obrigatório (KlSignalBundleView only)',
        )
      }

      assertValidSignalBundle(need.signal_bundle)
      const needScope = normalizeScope(need.scope)
      const bundleScope = normalizeScope(need.signal_bundle.scope)
      if (needScope.workspace_id !== bundleScope.workspace_id) {
        scopeMismatch(
          'recommend',
          needScope.workspace_id,
          bundleScope.workspace_id,
        )
      }

      const evaluation = evaluateSignals(need.signal_bundle)
      return buildRecommendations(evaluation, {
        ...need,
        scope: needScope,
        signal_bundle: need.signal_bundle,
      })
    },
  }
}
