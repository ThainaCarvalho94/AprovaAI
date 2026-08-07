/**
 * knowledge_layer/intelligence/services/interpretation.service
 *
 * PR-INT-04: InterpretationService — Interpretation Core.
 *
 * Pipeline: interpret → normalize → extractKnowledge → buildInterpretation
 * → KlInterpretationView.
 *
 * Consome exclusivamente Assembled Context (via need ou AssembledContextPort).
 * Nunca acessa Retrieval / Search Index / Embedding / kl_core / kl_search.
 * Não recomenda · não prioriza · não emite Signals · sem IA.
 */

import type { AssembledContextPort } from '../internal/assembled-context.port'
import type { InterpretationStrategyProvider } from '../internal/interpretation-strategy.provider'
import { createStructuralInterpretationStrategy } from '../internal/interpretation-strategy.provider'
import type { KlAssembledContextView } from '../ports/assembled-context.types'
import type { InterpretationServicePort } from '../ports/interpretation.port'
import type {
  KlExtractedKnowledge,
  KlIntelligenceScope,
  KlInterpretationNeed,
  KlInterpretationView,
  KlInterpretedConcept,
  KlInterpretedReference,
  KlInterpretedRelation,
  KlNormalizedAssembledContext,
  KlStructuralEvidence,
} from '../ports/public-types'
import {
  assembledContextRequired,
  invalidAssembledContext,
  scopeMismatch,
} from './errors'

export type InterpretationServiceDeps = {
  assembledContext: AssembledContextPort
  /** Contrato de extensão futura — sem IA; default estrutural. */
  strategy?: InterpretationStrategyProvider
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

function assertValidContext(
  context: unknown,
): asserts context is KlAssembledContextView {
  if (!isObject(context)) {
    invalidAssembledContext('normalize', 'valor ausente ou não-objeto')
  }
  if (!Array.isArray(context.items)) {
    invalidAssembledContext('normalize', 'items deve ser array')
  }
  if (!Array.isArray(context.references)) {
    invalidAssembledContext('normalize', 'references deve ser array')
  }
  if (!Array.isArray(context.documents)) {
    invalidAssembledContext('normalize', 'documents deve ser array')
  }
  if (!Array.isArray(context.versions)) {
    invalidAssembledContext('normalize', 'versions deve ser array')
  }
  if (!Array.isArray(context.chunks)) {
    invalidAssembledContext('normalize', 'chunks deve ser array')
  }
  if (!Array.isArray(context.citations)) {
    invalidAssembledContext('normalize', 'citations deve ser array')
  }
  if (!isObject(context.scope) || typeof context.scope.workspace_id !== 'string') {
    invalidAssembledContext('normalize', 'scope.workspace_id obrigatório')
  }
  if (typeof context.empty !== 'boolean') {
    invalidAssembledContext('normalize', 'empty deve ser boolean')
  }
}

function toReference(ref: {
  chunk_id: string
  version_id: string
  document_id: string
  source_id: string | null
}): KlInterpretedReference {
  return {
    chunk_id: ref.chunk_id,
    version_id: ref.version_id,
    document_id: ref.document_id,
    source_id: ref.source_id ?? null,
  }
}

function compareRefs(a: KlInterpretedReference, b: KlInterpretedReference): number {
  const byDoc = a.document_id.localeCompare(b.document_id)
  if (byDoc !== 0) return byDoc
  const byVer = a.version_id.localeCompare(b.version_id)
  if (byVer !== 0) return byVer
  return a.chunk_id.localeCompare(b.chunk_id)
}

export function createInterpretationService(
  deps: InterpretationServiceDeps,
): InterpretationServicePort {
  const strategy =
    deps.strategy ?? createStructuralInterpretationStrategy()

  function normalize(
    context: KlAssembledContextView,
  ): KlNormalizedAssembledContext {
    if (strategy.normalize) {
      return strategy.normalize(context)
    }

    assertValidContext(context)

    const items = context.items.map(toReference).slice().sort(compareRefs)
    const references = context.references
      .map(toReference)
      .slice()
      .sort(compareRefs)

    const documents = context.documents
      .map((doc) => ({
        document_id: doc.document_id,
        version_id: doc.version_id,
        source_id: doc.source_id ?? null,
        chunk_ids: doc.chunks.map((c) => c.chunk_id).slice().sort(),
        presentation_order: doc.presentation_order,
      }))
      .slice()
      .sort((a, b) => {
        if (a.presentation_order !== b.presentation_order) {
          return a.presentation_order - b.presentation_order
        }
        return a.document_id.localeCompare(b.document_id)
      })

    const versions = context.versions
      .map((v) => ({
        version_id: v.version_id,
        document_id: v.document_id,
        source_id: v.source_id ?? null,
      }))
      .slice()
      .sort((a, b) => {
        const byDoc = a.document_id.localeCompare(b.document_id)
        if (byDoc !== 0) return byDoc
        return a.version_id.localeCompare(b.version_id)
      })

    const chunks = context.chunks
      .map((c) => ({
        chunk_id: c.chunk_id,
        version_id: c.version_id,
        document_id: c.document_id,
        source_id: c.source_id ?? null,
        presentation_order: c.presentation_order,
        structural_score: c.structural_score,
      }))
      .slice()
      .sort((a, b) => {
        if (a.presentation_order !== b.presentation_order) {
          return a.presentation_order - b.presentation_order
        }
        return a.chunk_id.localeCompare(b.chunk_id)
      })

    const citations = context.citations
      .map((c) => ({
        chunk_id: c.chunk_id,
        version_id: c.version_id,
        document_id: c.document_id,
        source_id: c.source_id ?? null,
        presentation_order: c.presentation_order,
      }))
      .slice()
      .sort((a, b) => {
        if (a.presentation_order !== b.presentation_order) {
          return a.presentation_order - b.presentation_order
        }
        return a.chunk_id.localeCompare(b.chunk_id)
      })

    const empty =
      items.length === 0 &&
      documents.length === 0 &&
      chunks.length === 0 &&
      citations.length === 0

    return {
      items,
      references,
      documents,
      versions,
      chunks,
      citations,
      scope: normalizeScope(context.scope),
      consumer_profile: context.consumer_profile ?? null,
      empty,
      metadata: Object.freeze({ ...(context.metadata ?? {}) }),
    }
  }

  function extractKnowledge(
    normalized: KlNormalizedAssembledContext,
  ): KlExtractedKnowledge {
    if (strategy.extractKnowledge) {
      return strategy.extractKnowledge(normalized)
    }

    const concepts: KlInterpretedConcept[] = normalized.documents.map((doc) => ({
      concept_key: `document:${doc.document_id}:version:${doc.version_id}`,
      document_id: doc.document_id,
      version_id: doc.version_id,
      source_id: doc.source_id,
      chunk_ids: doc.chunk_ids,
      presentation_order: doc.presentation_order,
    }))

    const relations: KlInterpretedRelation[] = []

    for (const doc of normalized.documents) {
      relations.push({
        relation_key: `document_has_version:${doc.document_id}:${doc.version_id}`,
        relation_type: 'document_has_version',
        source_entity_type: 'document',
        source_entity_id: doc.document_id,
        target_entity_type: 'version',
        target_entity_id: doc.version_id,
      })
    }

    for (const chunk of normalized.chunks) {
      relations.push({
        relation_key: `version_has_chunk:${chunk.version_id}:${chunk.chunk_id}`,
        relation_type: 'version_has_chunk',
        source_entity_type: 'version',
        source_entity_id: chunk.version_id,
        target_entity_type: 'chunk',
        target_entity_id: chunk.chunk_id,
      })
    }

    for (const citation of normalized.citations) {
      relations.push({
        relation_key: `citation_anchors_chunk:${citation.chunk_id}:${citation.presentation_order}`,
        relation_type: 'citation_anchors_chunk',
        source_entity_type: 'citation',
        source_entity_id: `${citation.document_id}:${citation.chunk_id}:${citation.presentation_order}`,
        target_entity_type: 'chunk',
        target_entity_id: citation.chunk_id,
      })
    }

    relations.sort((a, b) => a.relation_key.localeCompare(b.relation_key))

    const references = normalized.references.length
      ? normalized.references.slice()
      : normalized.items.slice()
    references.sort(compareRefs)

    const evidence: KlStructuralEvidence[] = []

    for (const citation of normalized.citations) {
      evidence.push({
        evidence_key: `citation:${citation.chunk_id}:${citation.presentation_order}`,
        kind: 'citation',
        chunk_id: citation.chunk_id,
        version_id: citation.version_id,
        document_id: citation.document_id,
        source_id: citation.source_id,
        presentation_order: citation.presentation_order,
        structural_score: null,
      })
    }

    for (const chunk of normalized.chunks) {
      evidence.push({
        evidence_key: `chunk:${chunk.chunk_id}:${chunk.presentation_order}`,
        kind: 'chunk',
        chunk_id: chunk.chunk_id,
        version_id: chunk.version_id,
        document_id: chunk.document_id,
        source_id: chunk.source_id,
        presentation_order: chunk.presentation_order,
        structural_score: chunk.structural_score,
      })
    }

    for (const doc of normalized.documents) {
      evidence.push({
        evidence_key: `document_group:${doc.document_id}:${doc.version_id}`,
        kind: 'document_group',
        chunk_id: null,
        version_id: doc.version_id,
        document_id: doc.document_id,
        source_id: doc.source_id,
        presentation_order: doc.presentation_order,
        structural_score: null,
      })
    }

    evidence.sort((a, b) => {
      if (a.presentation_order !== b.presentation_order) {
        return a.presentation_order - b.presentation_order
      }
      return a.evidence_key.localeCompare(b.evidence_key)
    })

    return {
      concepts,
      relations,
      references,
      evidence,
      scope: normalized.scope,
      empty: normalized.empty,
      source_metadata: normalized.metadata,
    }
  }

  function buildInterpretation(
    extracted: KlExtractedKnowledge,
    need: KlInterpretationNeed,
  ): KlInterpretationView {
    return {
      concepts: extracted.concepts,
      relations: extracted.relations,
      references: extracted.references,
      evidence: extracted.evidence,
      scope: normalizeScope(need.scope),
      empty: extracted.empty,
      metadata: Object.freeze({
        intent: need.intent,
        strategy_id: strategy.strategy_id,
        strategy_kind: strategy.kind,
        concept_count: extracted.concepts.length,
        relation_count: extracted.relations.length,
        reference_count: extracted.references.length,
        evidence_count: extracted.evidence.length,
        source_metadata: extracted.source_metadata,
        signals: false,
        recommendation: false,
        ranking: false,
        priority: false,
        ai: false,
      }),
    }
  }

  return {
    normalize,
    extractKnowledge,
    buildInterpretation,

    async interpret(need: KlInterpretationNeed): Promise<KlInterpretationView> {
      if (!need || typeof need.intent !== 'string' || !need.scope?.workspace_id) {
        invalidAssembledContext(
          'interpret',
          'need.intent e need.scope.workspace_id obrigatórios',
        )
      }

      const context =
        need.assembled_context ??
        (await deps.assembledContext.ensure(
          {
            intent: need.intent,
            assembled_context: need.assembled_context,
          },
          need.scope,
        ))

      if (!context) {
        assembledContextRequired('interpret')
      }

      assertValidContext(context)

      if (context.scope.workspace_id !== need.scope.workspace_id) {
        scopeMismatch(
          'interpret',
          need.scope.workspace_id,
          context.scope.workspace_id,
        )
      }

      const normalized = normalize(context)
      const extracted = extractKnowledge(normalized)
      return buildInterpretation(extracted, need)
    },
  }
}
