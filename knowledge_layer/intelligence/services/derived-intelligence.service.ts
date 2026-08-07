/**
 * knowledge_layer/intelligence/services/derived-intelligence.service
 *
 * PR-INT-08: DerivedIntelligenceService (alias KL-INT-01: IntelligenceDerivedService).
 * Lifecycle regenerável Summary / Graph View em kl_intelligence.
 *
 * Consome exclusivamente KlInterpretationView · KlRecommendationView.
 * Não altera Foundation · Search · Recommendation · Outcomes.
 * Sem IA / LLM / Learning Engine / Mentor AI.
 */

import type { DerivedRepositoryPort } from '../internal/derived-repository.port'
import type { GraphViewRecord } from '../internal/derived-repository.port'
import type { SummaryRecord } from '../internal/derived-repository.port'
import type { DerivedStrategyProvider } from '../internal/derived-strategy.provider'
import type { DerivedIntelligenceServicePort } from '../ports/derived.port'
import type {
  KlBuildGraphViewNeed,
  KlBuildSummaryNeed,
  KlDerivedActivateNeed,
  KlDerivedObsoleteNeed,
  KlDerivedRebuildNeed,
  KlGraphView,
  KlInterpretationView,
  KlRecommendationView,
  KlSummaryView,
} from '../ports/public-types'
import {
  derivedInvalidState,
  derivedNotFound,
  invalidInterpretation,
  orgInvalidInput,
} from './errors'

export type DerivedIntelligenceServiceDeps = {
  repository: DerivedRepositoryPort
  /** Contrato de estratégia futura — sem IA. */
  strategy?: DerivedStrategyProvider
  /** Injetável para testes determinísticos. */
  createId?: () => string
}

function defaultId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `drv-${Date.now()}-${Math.random()}`
}

function requireWorkspace(operation: string, workspaceId: string) {
  if (!workspaceId) {
    orgInvalidInput(operation, 'workspace_id é obrigatório')
  }
}

function requireInterpretation(
  operation: string,
  interpretation: KlInterpretationView | null | undefined,
): KlInterpretationView {
  if (!interpretation) {
    invalidInterpretation(operation, 'KlInterpretationView é obrigatório')
  }
  if (
    typeof interpretation !== 'object' ||
    !Array.isArray(interpretation.concepts) ||
    !Array.isArray(interpretation.relations) ||
    !Array.isArray(interpretation.references) ||
    !Array.isArray(interpretation.evidence)
  ) {
    invalidInterpretation(
      operation,
      'KlInterpretationView deve expor concepts/relations/references/evidence',
    )
  }
  return interpretation
}

function normalizeOptionalRecommendation(
  recommendation: KlRecommendationView | null | undefined,
): KlRecommendationView | null {
  return recommendation ?? null
}

function defaultSummaryBuild(
  interpretation: KlInterpretationView,
  recommendation: KlRecommendationView | null,
): {
  citation_anchor_ids: string[]
  metadata: Record<string, unknown>
} {
  const fromEvidence = interpretation.evidence
    .filter((e) => e.kind === 'citation' || e.kind === 'chunk')
    .map((e) => e.chunk_id ?? e.evidence_key)
    .filter((id): id is string => Boolean(id))
  const fromRefs = interpretation.references.map((r) => r.chunk_id)
  const citation_anchor_ids = [...new Set([...fromEvidence, ...fromRefs])]

  return {
    citation_anchor_ids,
    metadata: {
      derived: true,
      rebuildable: true,
      pipeline: 'summary',
      source: 'KlInterpretationView',
      recommendation_source: recommendation ? 'KlRecommendationView' : null,
      concept_count: interpretation.concepts.length,
      relation_count: interpretation.relations.length,
      reference_count: interpretation.references.length,
      evidence_count: interpretation.evidence.length,
      recommendation_count: recommendation?.recommendations.length ?? 0,
      interpretation_empty: interpretation.empty,
      recommendation_empty: recommendation?.empty ?? null,
      synthetic_text: false,
      ai: false,
      learning_engine: false,
      mentor_ai: false,
    },
  }
}

function defaultGraphViewBuild(
  interpretation: KlInterpretationView,
  recommendation: KlRecommendationView | null,
): {
  relation_keys: string[]
  metadata: Record<string, unknown>
} {
  const relation_keys = interpretation.relations.map((r) => r.relation_key)
  return {
    relation_keys,
    metadata: {
      derived: true,
      rebuildable: true,
      pipeline: 'graph_view',
      source: 'KlInterpretationView',
      recommendation_source: recommendation ? 'KlRecommendationView' : null,
      relation_keys,
      relation_count: relation_keys.length,
      concept_count: interpretation.concepts.length,
      recommendation_count: recommendation?.recommendations.length ?? 0,
      interpretation_empty: interpretation.empty,
      recommendation_empty: recommendation?.empty ?? null,
      graph_payload: false,
      asset: false,
      ai: false,
      learning_engine: false,
      mentor_ai: false,
    },
  }
}

function toSummaryView(row: SummaryRecord): KlSummaryView {
  return {
    summary_id: row.summary_id,
    workspace_id: row.workspace_id,
    scope: row.scope,
    generation: row.generation,
    status: row.status,
    citation_anchor_ids: [...row.citation_anchor_ids],
    empty: row.citation_anchor_ids.length === 0,
    metadata: { ...row.metadata },
  }
}

function toGraphView(row: GraphViewRecord): KlGraphView {
  const keys = Array.isArray(row.metadata.relation_keys)
    ? (row.metadata.relation_keys as string[])
    : []
  return {
    graph_view_id: row.graph_view_id,
    workspace_id: row.workspace_id,
    scope: row.scope,
    generation: row.generation,
    status: row.status,
    relation_keys: [...keys],
    empty: keys.length === 0,
    metadata: { ...row.metadata },
  }
}

/**
 * Factory: DerivedIntelligenceService.
 * Alias arquitetural: IntelligenceDerivedService (KL-INT-01 §7.5).
 */
export function createDerivedIntelligenceService(
  deps: DerivedIntelligenceServiceDeps,
): DerivedIntelligenceServicePort {
  const { repository, strategy } = deps
  const createId = deps.createId ?? defaultId

  async function buildSummary(
    need: KlBuildSummaryNeed,
  ): Promise<KlSummaryView> {
    requireWorkspace('DerivedIntelligenceService.buildSummary', need.workspace_id)
    const interpretation = requireInterpretation(
      'DerivedIntelligenceService.buildSummary',
      need.interpretation,
    )
    const recommendation = normalizeOptionalRecommendation(need.recommendation)

    const structural =
      strategy?.buildSummary?.(interpretation, recommendation) ??
      defaultSummaryBuild(interpretation, recommendation)

    const pending = repository.insertPendingSummary({
      summary_id: createId(),
      workspace_id: need.workspace_id,
      scope: need.scope ?? null,
      generation: need.generation ?? null,
      metadata: {
        derived: true,
        rebuildable: true,
        pipeline: 'summary',
      },
    })

    const built = repository.markSummaryBuilt(pending.summary_id, {
      citation_anchor_ids: [...structural.citation_anchor_ids],
      metadata: {
        ...structural.metadata,
        strategy_id: strategy?.strategy_id ?? 'structural-derived-default',
        strategy_kind: strategy?.kind ?? 'structural',
      },
    })
    return toSummaryView(built)
  }

  async function buildGraphView(
    need: KlBuildGraphViewNeed,
  ): Promise<KlGraphView> {
    requireWorkspace(
      'DerivedIntelligenceService.buildGraphView',
      need.workspace_id,
    )
    const interpretation = requireInterpretation(
      'DerivedIntelligenceService.buildGraphView',
      need.interpretation,
    )
    const recommendation = normalizeOptionalRecommendation(need.recommendation)

    const structural =
      strategy?.buildGraphView?.(interpretation, recommendation) ??
      defaultGraphViewBuild(interpretation, recommendation)

    const pending = repository.insertPendingGraphView({
      graph_view_id: createId(),
      workspace_id: need.workspace_id,
      scope: need.scope ?? null,
      generation: need.generation ?? null,
      metadata: {
        derived: true,
        rebuildable: true,
        pipeline: 'graph_view',
      },
    })

    const built = repository.markGraphViewBuilt(pending.graph_view_id, {
      metadata: {
        ...structural.metadata,
        relation_keys: [...structural.relation_keys],
        strategy_id: strategy?.strategy_id ?? 'structural-derived-default',
        strategy_kind: strategy?.kind ?? 'structural',
      },
    })
    return toGraphView(built)
  }

  async function activate(
    need: KlDerivedActivateNeed,
  ): Promise<KlSummaryView | KlGraphView> {
    if (need.kind === 'summary') {
      const current = repository.findSummaryById(need.id)
      if (!current) derivedNotFound('summary', need.id)
      if (current.status !== 'pending') {
        derivedInvalidState('summary', need.id, 'pending', current.status)
      }
      if (!current.metadata?.built) {
        derivedInvalidState('summary', need.id, 'built', 'not-built')
      }
      return toSummaryView(repository.activateSummaryExclusive(need.id))
    }

    const current = repository.findGraphViewById(need.id)
    if (!current) derivedNotFound('graph_view', need.id)
    if (current.status !== 'pending') {
      derivedInvalidState('graph_view', need.id, 'pending', current.status)
    }
    if (!current.metadata?.built) {
      derivedInvalidState('graph_view', need.id, 'built', 'not-built')
    }
    return toGraphView(repository.activateGraphViewExclusive(need.id))
  }

  async function obsolete(
    need: KlDerivedObsoleteNeed,
  ): Promise<KlSummaryView | KlGraphView> {
    if (need.kind === 'summary') {
      const current = repository.findSummaryById(need.id)
      if (!current) derivedNotFound('summary', need.id)
      return toSummaryView(repository.markSummaryObsolete(need.id))
    }

    const current = repository.findGraphViewById(need.id)
    if (!current) derivedNotFound('graph_view', need.id)
    return toGraphView(repository.markGraphViewObsolete(need.id))
  }

  async function rebuild(
    need: KlDerivedRebuildNeed,
  ): Promise<KlSummaryView | KlGraphView> {
    if (need.kind === 'summary') {
      const built = await buildSummary(need)
      return activate({ kind: 'summary', id: built.summary_id })
    }
    const built = await buildGraphView(need)
    return activate({ kind: 'graph_view', id: built.graph_view_id })
  }

  return {
    buildSummary,
    buildGraphView,
    activate,
    obsolete,
    rebuild,
  }
}

/** Alias alinhado a KL-INT-01 §7.5. */
export const createIntelligenceDerivedService = createDerivedIntelligenceService
