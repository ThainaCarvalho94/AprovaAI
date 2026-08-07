/**
 * knowledge_layer/intelligence/services/signals.service — SignalsService.
 *
 * PR-INT-05: Signal Families A (Evidence · Confidence · Ranking).
 * PR-INT-06: Signal Families B (Priority · Weakness · Review).
 *
 * Pipeline: KlInterpretationView
 *   → buildEvidenceSignals()
 *   → buildConfidenceSignals()
 *   → buildRankingSignals()
 *   → buildPrioritySignals()
 *   → buildWeaknessSignals()
 *   → buildReviewSignals()
 *   → buildSignalBundle() → KlSignalBundleView
 *
 * Consome exclusivamente KlInterpretationView (+ composição do bundle parcial A).
 * Nunca acessa Assembled Context · Search · kl_core · kl_search.
 * Não recomenda · sem IA · sem Outcomes persistidos · sem alterar Foundation.
 */

import type { SignalStrategyProvider } from '../internal/signal-strategy.provider'
import { createStructuralSignalStrategy } from '../internal/signal-strategy.provider'
import type { SignalsServicePort } from '../ports/signals.port'
import type {
  KlConfidenceBand,
  KlConfidenceView,
  KlEvidenceView,
  KlIntelligenceScope,
  KlInterpretationView,
  KlInterpretedConcept,
  KlPriorityView,
  KlRankingView,
  KlReviewView,
  KlSignalBundleView,
  KlWeaknessView,
} from '../ports/public-types'
import { invalidInterpretation } from './errors'

export type SignalsServiceDeps = {
  /** Contrato de extensão futura — sem IA; default estrutural. */
  strategy?: SignalStrategyProvider
}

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

function assertValidInterpretation(
  interpretation: unknown,
): asserts interpretation is KlInterpretationView {
  if (!isObject(interpretation)) {
    invalidInterpretation('signals', 'valor ausente ou não-objeto')
  }
  if (!Array.isArray(interpretation.concepts)) {
    invalidInterpretation('signals', 'concepts deve ser array')
  }
  if (!Array.isArray(interpretation.relations)) {
    invalidInterpretation('signals', 'relations deve ser array')
  }
  if (!Array.isArray(interpretation.references)) {
    invalidInterpretation('signals', 'references deve ser array')
  }
  if (!Array.isArray(interpretation.evidence)) {
    invalidInterpretation('signals', 'evidence deve ser array')
  }
  if (
    !isObject(interpretation.scope) ||
    typeof interpretation.scope.workspace_id !== 'string'
  ) {
    invalidInterpretation('signals', 'scope.workspace_id obrigatório')
  }
  if (typeof interpretation.empty !== 'boolean') {
    invalidInterpretation('signals', 'empty deve ser boolean')
  }
}

function resolveConfidenceBand(
  interpretation: KlInterpretationView,
): KlConfidenceBand {
  if (interpretation.empty) return 'none'

  const hasEvidence = interpretation.evidence.length > 0
  const hasConcepts = interpretation.concepts.length > 0
  const hasRefs = interpretation.references.length > 0
  const hasRelations = interpretation.relations.length > 0

  if (!hasEvidence && !hasRefs) return 'low'
  if (hasEvidence && hasConcepts && hasRefs && hasRelations) return 'high'
  if (hasEvidence && (hasConcepts || hasRefs)) return 'medium'
  return 'low'
}

function evidenceAnchors(item: {
  chunk_id: string | null
  version_id: string
  document_id: string
  source_id: string | null
}): string[] {
  const anchors = [
    `document:${item.document_id}`,
    `version:${item.version_id}`,
  ]
  if (item.chunk_id) anchors.push(`chunk:${item.chunk_id}`)
  if (item.source_id) anchors.push(`source:${item.source_id}`)
  return anchors
}

function conceptAnchors(concept: KlInterpretedConcept): string[] {
  const anchors = [
    `document:${concept.document_id}`,
    `version:${concept.version_id}`,
  ]
  for (const chunkId of concept.chunk_ids) {
    anchors.push(`chunk:${chunkId}`)
  }
  if (concept.source_id) anchors.push(`source:${concept.source_id}`)
  return anchors
}

function evidenceDensityForConcept(
  interpretation: KlInterpretationView,
  concept: KlInterpretedConcept,
): number {
  const chunkSet = new Set(concept.chunk_ids)
  let density = 0
  for (const item of interpretation.evidence) {
    if (item.document_id !== concept.document_id) continue
    if (item.version_id !== concept.version_id) continue
    if (item.chunk_id === null || chunkSet.has(item.chunk_id)) {
      density += 1
    }
  }
  return density
}

function conceptHasEvidence(
  interpretation: KlInterpretationView,
  concept: KlInterpretedConcept,
): boolean {
  return evidenceDensityForConcept(interpretation, concept) > 0
}

function relationTouchCount(
  interpretation: KlInterpretationView,
  concept: KlInterpretedConcept,
): number {
  let count = 0
  for (const relation of interpretation.relations) {
    const touchesDoc =
      (relation.source_entity_type === 'document' &&
        relation.source_entity_id === concept.document_id) ||
      (relation.target_entity_type === 'document' &&
        relation.target_entity_id === concept.document_id)
    const touchesVersion =
      (relation.source_entity_type === 'version' &&
        relation.source_entity_id === concept.version_id) ||
      (relation.target_entity_type === 'version' &&
        relation.target_entity_id === concept.version_id)
    const touchesChunk = concept.chunk_ids.some(
      (chunkId) =>
        (relation.source_entity_type === 'chunk' &&
          relation.source_entity_id === chunkId) ||
        (relation.target_entity_type === 'chunk' &&
          relation.target_entity_id === chunkId),
    )
    if (touchesDoc || touchesVersion || touchesChunk) count += 1
  }
  return count
}

export function createSignalsService(
  deps: SignalsServiceDeps = {},
): SignalsServicePort {
  const strategy = deps.strategy ?? createStructuralSignalStrategy()

  function buildEvidenceSignals(
    interpretation: KlInterpretationView,
  ): readonly KlEvidenceView[] {
    if (strategy.buildEvidenceSignals) {
      return strategy.buildEvidenceSignals(interpretation)
    }

    assertValidInterpretation(interpretation)
    const scope = normalizeScope(interpretation.scope)

    const signals = interpretation.evidence
      .map((item) => ({
        signal_key: `SIG.EVIDENCE:${item.evidence_key}`,
        signal_family: 'SIG.EVIDENCE' as const,
        scope,
        evidence_key: item.evidence_key,
        kind: item.kind,
        anchors: evidenceAnchors(item),
        presentation_order: item.presentation_order,
        structural_score: item.structural_score,
        explanation: `evidence:${item.kind}:${item.evidence_key}`,
        empty: false,
      }))
      .slice()
      .sort((a, b) => {
        if (a.presentation_order !== b.presentation_order) {
          return a.presentation_order - b.presentation_order
        }
        return a.signal_key.localeCompare(b.signal_key)
      })

    return signals
  }

  function buildConfidenceSignals(
    interpretation: KlInterpretationView,
  ): readonly KlConfidenceView[] {
    if (strategy.buildConfidenceSignals) {
      return strategy.buildConfidenceSignals(interpretation)
    }

    assertValidInterpretation(interpretation)
    const scope = normalizeScope(interpretation.scope)
    const band = resolveConfidenceBand(interpretation)
    const grounded =
      !interpretation.empty &&
      interpretation.evidence.length > 0 &&
      interpretation.references.length > 0

    return [
      {
        signal_key: `SIG.CONFIDENCE:aggregate:${scope.workspace_id}`,
        signal_family: 'SIG.CONFIDENCE',
        scope,
        band,
        concept_count: interpretation.concepts.length,
        relation_count: interpretation.relations.length,
        reference_count: interpretation.references.length,
        evidence_count: interpretation.evidence.length,
        grounded,
        explanation: `confidence:${band}:grounded=${grounded}`,
        empty: interpretation.empty,
      },
    ]
  }

  function buildRankingSignals(
    interpretation: KlInterpretationView,
  ): readonly KlRankingView[] {
    if (strategy.buildRankingSignals) {
      return strategy.buildRankingSignals(interpretation)
    }

    assertValidInterpretation(interpretation)
    const scope = normalizeScope(interpretation.scope)

    const ordered = interpretation.concepts
      .slice()
      .sort((a, b) => {
        if (a.presentation_order !== b.presentation_order) {
          return a.presentation_order - b.presentation_order
        }
        return a.concept_key.localeCompare(b.concept_key)
      })

    return ordered.map((concept, index) => ({
      signal_key: `SIG.RANKING:${concept.concept_key}`,
      signal_family: 'SIG.RANKING' as const,
      scope,
      rank: index + 1,
      concept_key: concept.concept_key,
      document_id: concept.document_id,
      version_id: concept.version_id,
      presentation_order: concept.presentation_order,
      explanation: `ranking:structural:${index + 1}:${concept.concept_key}`,
      empty: false,
    }))
  }

  function buildPrioritySignals(
    interpretation: KlInterpretationView,
  ): readonly KlPriorityView[] {
    if (strategy.buildPrioritySignals) {
      return strategy.buildPrioritySignals(interpretation)
    }

    assertValidInterpretation(interpretation)
    const scope = normalizeScope(interpretation.scope)

    const ordered = interpretation.concepts
      .slice()
      .map((concept) => ({
        concept,
        evidence_density: evidenceDensityForConcept(interpretation, concept),
      }))
      .sort((a, b) => {
        // Menor densidade de evidência → maior prioridade de estudo do conhecimento.
        if (a.evidence_density !== b.evidence_density) {
          return a.evidence_density - b.evidence_density
        }
        if (a.concept.presentation_order !== b.concept.presentation_order) {
          return a.concept.presentation_order - b.concept.presentation_order
        }
        return a.concept.concept_key.localeCompare(b.concept.concept_key)
      })

    return ordered.map((entry, index) => ({
      signal_key: `SIG.PRIORITY:${entry.concept.concept_key}`,
      signal_family: 'SIG.PRIORITY' as const,
      scope,
      priority_rank: index + 1,
      concept_key: entry.concept.concept_key,
      document_id: entry.concept.document_id,
      version_id: entry.concept.version_id,
      evidence_density: entry.evidence_density,
      presentation_order: entry.concept.presentation_order,
      explanation: `priority:density=${entry.evidence_density}:${entry.concept.concept_key}`,
      empty: false,
    }))
  }

  function buildWeaknessSignals(
    interpretation: KlInterpretationView,
  ): readonly KlWeaknessView[] {
    if (strategy.buildWeaknessSignals) {
      return strategy.buildWeaknessSignals(interpretation)
    }

    assertValidInterpretation(interpretation)
    const scope = normalizeScope(interpretation.scope)
    const signals: KlWeaknessView[] = []

    for (const concept of interpretation.concepts) {
      if (concept.chunk_ids.length === 0) {
        const weakness_key = `missing_anchor:${concept.concept_key}`
        signals.push({
          signal_key: `SIG.WEAKNESS:${weakness_key}`,
          signal_family: 'SIG.WEAKNESS',
          scope,
          weakness_key,
          kind: 'missing_anchor',
          anchors: conceptAnchors(concept),
          concept_key: concept.concept_key,
          explanation: `weakness:missing_anchor:${concept.concept_key}`,
          empty: false,
        })
      }

      if (!conceptHasEvidence(interpretation, concept)) {
        const weakness_key = `missing_evidence:${concept.concept_key}`
        signals.push({
          signal_key: `SIG.WEAKNESS:${weakness_key}`,
          signal_family: 'SIG.WEAKNESS',
          scope,
          weakness_key,
          kind: 'missing_evidence',
          anchors: conceptAnchors(concept),
          concept_key: concept.concept_key,
          explanation: `weakness:missing_evidence:${concept.concept_key}`,
          empty: false,
        })
      }

      if (
        conceptHasEvidence(interpretation, concept) &&
        relationTouchCount(interpretation, concept) === 0
      ) {
        const weakness_key = `sparse_relations:${concept.concept_key}`
        signals.push({
          signal_key: `SIG.WEAKNESS:${weakness_key}`,
          signal_family: 'SIG.WEAKNESS',
          scope,
          weakness_key,
          kind: 'sparse_relations',
          anchors: conceptAnchors(concept),
          concept_key: concept.concept_key,
          explanation: `weakness:sparse_relations:${concept.concept_key}`,
          empty: false,
        })
      }
    }

    const evidenceChunks = new Set(
      interpretation.evidence
        .map((item) => item.chunk_id)
        .filter((id): id is string => typeof id === 'string' && id.length > 0),
    )
    for (const ref of interpretation.references) {
      if (!evidenceChunks.has(ref.chunk_id)) {
        const weakness_key = `ungrounded_reference:${ref.chunk_id}`
        signals.push({
          signal_key: `SIG.WEAKNESS:${weakness_key}`,
          signal_family: 'SIG.WEAKNESS',
          scope,
          weakness_key,
          kind: 'ungrounded_reference',
          anchors: [
            `document:${ref.document_id}`,
            `version:${ref.version_id}`,
            `chunk:${ref.chunk_id}`,
          ],
          concept_key: null,
          explanation: `weakness:ungrounded_reference:${ref.chunk_id}`,
          empty: false,
        })
      }
    }

    return signals.slice().sort((a, b) => a.signal_key.localeCompare(b.signal_key))
  }

  function buildReviewSignals(
    interpretation: KlInterpretationView,
  ): readonly KlReviewView[] {
    if (strategy.buildReviewSignals) {
      return strategy.buildReviewSignals(interpretation)
    }

    assertValidInterpretation(interpretation)
    const scope = normalizeScope(interpretation.scope)

    // Reforço ancorado: conceitos com evidência estrutural (publicados / grounded).
    const candidates = interpretation.concepts
      .filter((concept) => conceptHasEvidence(interpretation, concept))
      .slice()
      .sort((a, b) => {
        if (a.presentation_order !== b.presentation_order) {
          return a.presentation_order - b.presentation_order
        }
        return a.concept_key.localeCompare(b.concept_key)
      })

    return candidates.map((concept) => {
      const review_key = `reinforce:${concept.concept_key}`
      return {
        signal_key: `SIG.REVIEW:${review_key}`,
        signal_family: 'SIG.REVIEW' as const,
        scope,
        review_key,
        concept_key: concept.concept_key,
        document_id: concept.document_id,
        version_id: concept.version_id,
        anchors: conceptAnchors(concept),
        presentation_order: concept.presentation_order,
        explanation: `review:reinforce:${concept.concept_key}`,
        empty: false,
      }
    })
  }

  function buildSignalBundle(
    interpretation: KlInterpretationView,
  ): KlSignalBundleView {
    assertValidInterpretation(interpretation)

    const evidence = buildEvidenceSignals(interpretation)
    const confidence = buildConfidenceSignals(interpretation)
    const ranking = buildRankingSignals(interpretation)
    // Families B consomem InterpretationView + composição parcial A (A já materializada).
    const priority = buildPrioritySignals(interpretation)
    const weakness = buildWeaknessSignals(interpretation)
    const review = buildReviewSignals(interpretation)
    const scope = normalizeScope(interpretation.scope)
    const empty =
      interpretation.empty &&
      evidence.length === 0 &&
      ranking.length === 0 &&
      priority.length === 0 &&
      weakness.length === 0 &&
      review.length === 0

    return {
      evidence,
      confidence,
      ranking,
      priority,
      weakness,
      review,
      scope,
      empty,
      metadata: Object.freeze({
        strategy_id: strategy.strategy_id,
        strategy_kind: strategy.kind,
        evidence_count: evidence.length,
        confidence_count: confidence.length,
        ranking_count: ranking.length,
        priority_count: priority.length,
        weakness_count: weakness.length,
        review_count: review.length,
        recommendation: false,
        priority: true,
        weakness: true,
        review: true,
        ai: false,
        source: 'KlInterpretationView',
      }),
    }
  }

  return {
    buildEvidenceSignals,
    buildConfidenceSignals,
    buildRankingSignals,
    buildPrioritySignals,
    buildWeaknessSignals,
    buildReviewSignals,
    buildSignalBundle,
  }
}
