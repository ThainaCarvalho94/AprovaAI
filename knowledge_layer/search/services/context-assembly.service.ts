/**
 * knowledge_layer/search/services/context-assembly.service — ContextAssemblyService.
 *
 * PR-SR-06: Context Assembly (Organize). Transforma RetrievalSet em
 * Assembled Context estruturado para consumo futuro pelos Knowledge Services.
 *
 * Consome exclusivamente KlRetrievalSetView + CanonicalReadPort (read-only).
 * Nunca acessa Search Index nem Embedding diretamente.
 * Nunca muta kl_core / kl_search; nunca cria embeddings/índices; nunca executa Retrieval.
 * Sem IA, sem síntese, sem resposta textual, sem ranking.
 */

import type { AssemblyOrganizationProvider } from '../internal/assembly-organization-provider'
import { createStructuralAssemblyOrganization } from '../internal/assembly-organization-provider'
import type { CanonicalReadPort } from '../internal/canonical-read.port'
import type { ContextAssemblyServicePort } from '../ports/assembly.port'
import type {
  KlAssembledChunkRef,
  KlAssembledCitation,
  KlAssembledContextView,
  KlAssembledDocumentGroup,
  KlAssembledVersionRef,
  KlAssemblyNeed,
  KlCanonicalHitRef,
  KlNormalizedAssemblyHit,
  KlRetrievalSelectedHit,
  KlRetrievalSetView,
  KlSearchScope,
} from '../ports/public-types'
import { invalidRetrievalSet } from './errors'

export type ContextAssemblyServiceDeps = {
  /** Read-only: resolve trilha canônica. Nunca muta kl_core. */
  canonical: CanonicalReadPort
  /** Estratégia estrutural — abstração; sem semântica / IA. */
  organization?: AssemblyOrganizationProvider
}

function normalizeScope(scope: string | null | undefined): string | null {
  if (scope === undefined || scope === null || scope === '') return null
  return scope
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function assertValidRetrievalSet(set: unknown): asserts set is KlRetrievalSetView {
  if (!isObject(set)) {
    invalidRetrievalSet('valor ausente ou não-objeto')
  }
  if (!Array.isArray(set.selected)) {
    invalidRetrievalSet('selected deve ser array')
  }
  if (!isObject(set.scope) || typeof set.scope.workspace_id !== 'string') {
    invalidRetrievalSet('scope.workspace_id obrigatório')
  }
  if (typeof set.empty !== 'boolean') {
    invalidRetrievalSet('empty deve ser boolean')
  }
  if (set.empty !== (set.selected.length === 0)) {
    invalidRetrievalSet('empty inconsistente com selected.length')
  }
  for (let i = 0; i < set.selected.length; i++) {
    const hit = set.selected[i]
    if (!isObject(hit)) {
      invalidRetrievalSet(`selected[${i}] inválido`)
    }
    if (
      typeof hit.chunk_id !== 'string' ||
      typeof hit.version_id !== 'string' ||
      typeof hit.document_id !== 'string'
    ) {
      invalidRetrievalSet(`selected[${i}] sem âncoras canônicas`)
    }
    if (!isObject(hit.ref)) {
      invalidRetrievalSet(`selected[${i}].ref ausente`)
    }
    if (
      typeof hit.ref.chunk_id !== 'string' ||
      typeof hit.ref.version_id !== 'string' ||
      typeof hit.ref.document_id !== 'string'
    ) {
      invalidRetrievalSet(`selected[${i}].ref incompleto`)
    }
    if (typeof hit.structural_score !== 'number') {
      invalidRetrievalSet(`selected[${i}].structural_score inválido`)
    }
    if (hit.origin !== 'search_index_active') {
      invalidRetrievalSet(`selected[${i}].origin inválido`)
    }
  }
}

function toChunkRef(
  hit: KlNormalizedAssemblyHit,
  presentationOrder: number,
): KlAssembledChunkRef {
  return {
    chunk_id: hit.chunk_id,
    version_id: hit.version_id,
    document_id: hit.document_id,
    source_id: hit.ref.source_id,
    presentation_order: presentationOrder,
    structural_score: hit.structural_score,
    origin: hit.origin,
    from_retrieval_set: true,
    metadata: { ...hit.metadata },
  }
}

function toCitation(
  hit: KlNormalizedAssemblyHit,
  presentationOrder: number,
): KlAssembledCitation {
  return {
    chunk_id: hit.chunk_id,
    version_id: hit.version_id,
    document_id: hit.document_id,
    source_id: hit.ref.source_id,
    presentation_order: presentationOrder,
    from_retrieval_set: true,
    organization_role: 'context_ref',
    metadata: { ...hit.metadata },
  }
}

export function createContextAssemblyService(
  deps: ContextAssemblyServiceDeps,
): ContextAssemblyServicePort {
  const { canonical } = deps
  const organization =
    deps.organization ?? createStructuralAssemblyOrganization()

  async function normalize(
    set: KlRetrievalSetView,
  ): Promise<readonly KlNormalizedAssemblyHit[]> {
    assertValidRetrievalSet(set)

    const normalized: KlNormalizedAssemblyHit[] = []
    for (let i = 0; i < set.selected.length; i++) {
      const hit = set.selected[i] as KlRetrievalSelectedHit
      const trail = canonical.resolveTrail({
        chunk_id: hit.chunk_id,
        version_id: hit.version_id,
        document_id: hit.document_id,
      })
      if (!trail) continue

      normalized.push({
        ref: {
          chunk_id: trail.chunk_id,
          version_id: trail.version_id,
          document_id: trail.document_id,
          source_id: trail.source_id,
        },
        chunk_id: trail.chunk_id,
        version_id: trail.version_id,
        document_id: trail.document_id,
        retrieval_order: i,
        structural_score: hit.structural_score,
        origin: hit.origin,
        from_retrieval_set: true,
        metadata: {
          ...hit.metadata,
          assembly_role: 'organized_ref',
        },
      })
    }
    return normalized
  }

  function orderChunks(
    hits: readonly KlNormalizedAssemblyHit[],
  ): readonly KlNormalizedAssemblyHit[] {
    return [...hits]
      .sort((a, b) => a.retrieval_order - b.retrieval_order)
      .map((h) => ({
        ...h,
        ref: { ...h.ref },
        metadata: { ...h.metadata },
      }))
  }

  function groupByDocument(
    hits: readonly KlNormalizedAssemblyHit[],
  ): readonly KlAssembledDocumentGroup[] {
    const ordered = orderChunks(hits)
    const groups = new Map<string, KlAssembledDocumentGroup>()
    const order: string[] = []

    for (const hit of ordered) {
      const key = `${hit.document_id}::${hit.version_id}`
      let group = groups.get(key)
      if (!group) {
        group = {
          document_id: hit.document_id,
          version_id: hit.version_id,
          source_id: hit.ref.source_id,
          chunks: [],
          presentation_order: order.length,
        }
        groups.set(key, group)
        order.push(key)
      }
      const chunk = toChunkRef(hit, hit.retrieval_order)
      groups.set(key, {
        ...group,
        chunks: [...group.chunks, chunk],
      })
    }

    return order.map((key) => {
      const g = groups.get(key)!
      return {
        ...g,
        chunks: g.chunks.map((c) => ({ ...c, metadata: { ...c.metadata } })),
      }
    })
  }

  function buildContext(
    ordered: readonly KlNormalizedAssemblyHit[],
    groups: readonly KlAssembledDocumentGroup[],
    need: KlAssemblyNeed,
  ): KlAssembledContextView {
    const scope: KlSearchScope = {
      workspace_id: need.scope.workspace_id,
      scope: normalizeScope(need.scope.scope),
    }

    const items: KlCanonicalHitRef[] = ordered.map((h) => ({ ...h.ref }))
    const chunks = ordered.map((h) => toChunkRef(h, h.retrieval_order))
    const citations = ordered.map((h) => toCitation(h, h.retrieval_order))

    const versions: KlAssembledVersionRef[] = []
    const seenVersion = new Set<string>()
    for (const g of groups) {
      const key = `${g.document_id}::${g.version_id}`
      if (seenVersion.has(key)) continue
      seenVersion.add(key)
      versions.push({
        version_id: g.version_id,
        document_id: g.document_id,
        source_id: g.source_id,
      })
    }

    return {
      items,
      references: items.map((r) => ({ ...r })),
      documents: groups.map((g) => ({
        ...g,
        chunks: g.chunks.map((c) => ({ ...c, metadata: { ...c.metadata } })),
      })),
      versions,
      chunks,
      citations,
      scope,
      consumer_profile: need.consumer_profile ?? null,
      empty: ordered.length === 0,
      metadata: {
        organization: 'structural',
        from_retrieval_set: true,
        need: need.need,
        selected_count: need.retrieval_set.selected.length,
        assembled_count: ordered.length,
        document_group_count: groups.length,
      },
    }
  }

  return {
    normalize,
    groupByDocument,
    orderChunks,
    buildContext,

    async assemble(need: KlAssemblyNeed): Promise<KlAssembledContextView> {
      if (!need || typeof need.need !== 'string') {
        invalidRetrievalSet('KlAssemblyNeed.need obrigatório')
      }
      if (!need.scope || typeof need.scope.workspace_id !== 'string') {
        invalidRetrievalSet('KlAssemblyNeed.scope.workspace_id obrigatório')
      }
      assertValidRetrievalSet(need.retrieval_set)

      const needScope = normalizeScope(need.scope.scope)
      const setScope = normalizeScope(need.retrieval_set.scope.scope)
      if (need.retrieval_set.scope.workspace_id !== need.scope.workspace_id) {
        invalidRetrievalSet('scope.workspace_id diverge entre need e RetrievalSet')
      }
      if (needScope !== setScope) {
        invalidRetrievalSet('scope diverge entre need e RetrievalSet')
      }

      const normalized = await normalize(need.retrieval_set)
      const organized = organization.organize(normalized)
      const ordered = orderChunks(organized)
      const groups = groupByDocument(ordered)
      return buildContext(ordered, groups, need)
    },
  }
}
