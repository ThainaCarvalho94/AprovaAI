/**
 * knowledge_layer/search/services/retrieval.service — RetrievalService (Locate → Select).
 *
 * PR-SR-05: Retrieval Engine. Localiza índices ativos, seleciona subconjunto,
 * resolve referências canônicas e materializa Retrieval Set.
 *
 * Consome exclusivamente Embedding Active + Search Index Active.
 * Lê kl_core apenas via CanonicalReadPort (read-only).
 * Nunca muta kl_core, embeddings ou índices.
 * Sem Assembly, sem IA. SearchService.locate compõe este Locate (PR-SR-07).
 */

import type { CanonicalReadPort } from '../internal/canonical-read.port'
import type { EmbeddingRepositoryPort } from '../internal/embedding-repository.port'
import type {
  LocatedCandidate,
  RetrievalStrategyProvider,
} from '../internal/retrieval-strategy-provider'
import { createStructuralRetrievalStrategy } from '../internal/retrieval-strategy-provider'
import type { SearchIndexRepositoryPort } from '../internal/search-index-repository.port'
import type {
  KlLocatedCandidateView,
  RetrievalServicePort,
} from '../ports/retrieval.port'
import type {
  KlRetrievalIntent,
  KlRetrievalSelectedHit,
  KlRetrievalSetView,
  KlSearchScope,
} from '../ports/public-types'

export type RetrievalServiceDeps = {
  searchIndexes: SearchIndexRepositoryPort
  /** Read-only: verifica Embedding Active. Nunca muta embeddings. */
  embeddings: EmbeddingRepositoryPort
  /** Read-only: resolve trilha canônica. Nunca muta kl_core. */
  canonical: CanonicalReadPort
  /** Estratégia estrutural — abstração; sem semântica / IA. */
  strategy?: RetrievalStrategyProvider
}

function normalizeScope(scope: string | null | undefined): string | null {
  if (scope === undefined || scope === null || scope === '') return null
  return scope
}

function toLocatedView(c: LocatedCandidate): KlLocatedCandidateView {
  return {
    chunk_id: c.chunk_id,
    version_id: c.version_id,
    document_id: c.document_id,
    structural_score: c.structural_score,
    origin: 'search_index_active',
    metadata: {
      view_type: c.view_type,
      index_generation: c.index_generation,
      workspace_id: c.workspace_id,
      scope: c.scope,
      ...c.metadata,
    },
  }
}

export function createRetrievalService(
  deps: RetrievalServiceDeps,
): RetrievalServicePort {
  const { searchIndexes, embeddings, canonical } = deps
  const strategy = deps.strategy ?? createStructuralRetrievalStrategy()

  async function locate(
    intent: KlRetrievalIntent,
  ): Promise<readonly KlLocatedCandidateView[]> {
    const workspaceId = intent.scope.workspace_id
    const scope = normalizeScope(intent.scope.scope)
    if (!workspaceId) {
      return []
    }

    const activeIndexes = searchIndexes.listActiveInScope({
      workspace_id: workspaceId,
      scope,
    })

    const raw: LocatedCandidate[] = []
    for (const row of activeIndexes) {
      // pending/obsolete já excluídos por listActiveInScope
      if (!row.chunk_id) continue

      const embedding = embeddings.findById(row.embedding_id)
      if (!embedding || embedding.status !== 'active') {
        // Índice active sem Embedding Active correspondente — inelegível
        continue
      }

      raw.push({
        chunk_id: row.chunk_id,
        version_id: row.version_id,
        document_id: row.document_id,
        workspace_id: row.workspace_id,
        scope: row.scope,
        view_type: row.view_type,
        index_generation: row.index_generation,
        embedding_id: row.embedding_id,
        structural_score: 0,
        metadata: {
          from_search_result: true,
          embedding_status: embedding.status,
          index_status: row.status,
        },
      })
    }

    return strategy.applyStructuralScores(raw).map(toLocatedView)
  }

  async function resolveCanonicalRefs(
    candidates: readonly KlLocatedCandidateView[],
  ): Promise<readonly KlRetrievalSelectedHit[]> {
    const selected: KlRetrievalSelectedHit[] = []
    for (const c of candidates) {
      const trail = canonical.resolveTrail({
        chunk_id: c.chunk_id,
        version_id: c.version_id,
        document_id: c.document_id,
      })
      if (!trail) continue

      selected.push({
        ref: {
          chunk_id: trail.chunk_id,
          version_id: trail.version_id,
          document_id: trail.document_id,
          source_id: trail.source_id,
        },
        chunk_id: trail.chunk_id,
        version_id: trail.version_id,
        document_id: trail.document_id,
        structural_score: c.structural_score,
        origin: 'search_index_active',
        metadata: {
          ...c.metadata,
          selection_reason: 'structural_active_projection',
        },
      })
    }
    return selected
  }

  function buildRetrievalSet(
    selected: readonly KlRetrievalSelectedHit[],
    scope: KlSearchScope,
  ): KlRetrievalSetView {
    return {
      selected: selected.map((hit) => ({
        ...hit,
        ref: { ...hit.ref },
        metadata: { ...hit.metadata },
      })),
      scope: {
        workspace_id: scope.workspace_id,
        scope: normalizeScope(scope.scope),
      },
      empty: selected.length === 0,
    }
  }

  return {
    locate,

    async select(intent: KlRetrievalIntent): Promise<KlRetrievalSetView> {
      const located = await locate(intent)
      const limit =
        typeof intent.limit === 'number' && intent.limit > 0
          ? Math.floor(intent.limit)
          : located.length
      const sliced = located.slice(0, limit)
      const resolved = await resolveCanonicalRefs(sliced)
      return buildRetrievalSet(resolved, intent.scope)
    },

    resolveCanonicalRefs,
    buildRetrievalSet,
  }
}
