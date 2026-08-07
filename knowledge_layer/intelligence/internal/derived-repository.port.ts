/**
 * knowledge_layer/intelligence/internal/derived-repository.port
 *
 * PR-INT-08: ports internos IntelligenceDerivedWrite / Read para
 * Summary / Graph View em kl_intelligence.
 *
 * Intelligence depende deste port — nunca importa repositories/ nem
 * escreve kl_core / kl_search. Sem SQL neste módulo (adapter in-memory).
 * Descarte de derivados nunca apaga Subject/Topic/Concept/Relation / kl_core.
 */

export type SummaryLifecycleStatus =
  | 'pending'
  | 'active'
  | 'superseded'
  | 'archived'
  | 'obsolete'

export type GraphViewLifecycleStatus = 'pending' | 'active' | 'obsolete'

/** Registro interno — espelha identidade/estado de kl_intelligence.summary. */
export type SummaryRecord = {
  summary_id: string
  workspace_id: string
  scope: string | null
  generation: string | null
  status: SummaryLifecycleStatus
  citation_anchor_ids: string[]
  metadata: Record<string, unknown>
  created_at: string
  updated_at: string
}

/** Registro interno — espelha identidade/estado de kl_intelligence.graph_view. */
export type GraphViewRecord = {
  graph_view_id: string
  workspace_id: string
  scope: string | null
  generation: string | null
  status: GraphViewLifecycleStatus
  metadata: Record<string, unknown>
  created_at: string
  updated_at: string
}

export type InsertPendingSummaryInput = {
  summary_id: string
  workspace_id: string
  scope: string | null
  generation: string | null
  citation_anchor_ids?: string[]
  metadata?: Record<string, unknown>
}

export type InsertPendingGraphViewInput = {
  graph_view_id: string
  workspace_id: string
  scope: string | null
  generation: string | null
  metadata?: Record<string, unknown>
}

export type MarkBuiltSummaryPatch = {
  citation_anchor_ids: string[]
  metadata: Record<string, unknown>
}

export type MarkBuiltGraphViewPatch = {
  metadata: Record<string, unknown>
}

/**
 * Port de persistência derivada Intelligence (subset IntelligenceDerivedWrite/Read).
 * Garante no máximo um active por projeção (workspace, scope, generation).
 */
export type DerivedRepositoryPort = {
  insertPendingSummary(input: InsertPendingSummaryInput): SummaryRecord
  insertPendingGraphView(input: InsertPendingGraphViewInput): GraphViewRecord
  findSummaryById(summary_id: string): SummaryRecord | null
  findGraphViewById(graph_view_id: string): GraphViewRecord | null
  findActiveSummary(
    workspace_id: string,
    scope: string | null,
    generation: string | null,
  ): SummaryRecord | null
  findActiveGraphView(
    workspace_id: string,
    scope: string | null,
    generation: string | null,
  ): GraphViewRecord | null
  listSummariesByProjection(
    workspace_id: string,
    scope: string | null,
    generation: string | null,
  ): SummaryRecord[]
  listGraphViewsByProjection(
    workspace_id: string,
    scope: string | null,
    generation: string | null,
  ): GraphViewRecord[]
  markSummaryBuilt(
    summary_id: string,
    patch: MarkBuiltSummaryPatch,
  ): SummaryRecord
  markGraphViewBuilt(
    graph_view_id: string,
    patch: MarkBuiltGraphViewPatch,
  ): GraphViewRecord
  /**
   * Ativa o Summary e obsoleta o active anterior da mesma projeção.
   * Preserva histórico (append-only de linhas).
   */
  activateSummaryExclusive(summary_id: string): SummaryRecord
  /**
   * Ativa o Graph View e obsoleta o active anterior da mesma projeção.
   * Materializa graph_view_active_projection_uq em memória.
   */
  activateGraphViewExclusive(graph_view_id: string): GraphViewRecord
  markSummaryObsolete(summary_id: string): SummaryRecord
  markGraphViewObsolete(graph_view_id: string): GraphViewRecord
}

function projectionKey(
  workspace_id: string,
  scope: string | null,
  generation: string | null,
): string {
  return `${workspace_id}|${scope ?? ''}|${generation ?? ''}`
}

function nowIso(): string {
  return new Date().toISOString()
}

/**
 * Adapter in-memory de kl_intelligence.summary / graph_view — sem SQL,
 * sem kl_core / kl_search, sem mutação organizacional.
 */
export function createInMemoryDerivedRepository(): DerivedRepositoryPort {
  const summaries = new Map<string, SummaryRecord>()
  const graphViews = new Map<string, GraphViewRecord>()

  function requireSummary(summary_id: string): SummaryRecord {
    const row = summaries.get(summary_id)
    if (!row) {
      throw new Error(`Summary not found: ${summary_id}`)
    }
    return row
  }

  function requireGraphView(graph_view_id: string): GraphViewRecord {
    const row = graphViews.get(graph_view_id)
    if (!row) {
      throw new Error(`Graph View not found: ${graph_view_id}`)
    }
    return row
  }

  return {
    insertPendingSummary(input) {
      const ts = nowIso()
      const row: SummaryRecord = {
        summary_id: input.summary_id,
        workspace_id: input.workspace_id,
        scope: input.scope,
        generation: input.generation,
        status: 'pending',
        citation_anchor_ids: [...(input.citation_anchor_ids ?? [])],
        metadata: { ...(input.metadata ?? {}) },
        created_at: ts,
        updated_at: ts,
      }
      summaries.set(row.summary_id, row)
      return {
        ...row,
        citation_anchor_ids: [...row.citation_anchor_ids],
        metadata: { ...row.metadata },
      }
    },

    insertPendingGraphView(input) {
      const ts = nowIso()
      const row: GraphViewRecord = {
        graph_view_id: input.graph_view_id,
        workspace_id: input.workspace_id,
        scope: input.scope,
        generation: input.generation,
        status: 'pending',
        metadata: { ...(input.metadata ?? {}) },
        created_at: ts,
        updated_at: ts,
      }
      graphViews.set(row.graph_view_id, row)
      return { ...row, metadata: { ...row.metadata } }
    },

    findSummaryById(summary_id) {
      const row = summaries.get(summary_id)
      return row
        ? {
            ...row,
            citation_anchor_ids: [...row.citation_anchor_ids],
            metadata: { ...row.metadata },
          }
        : null
    },

    findGraphViewById(graph_view_id) {
      const row = graphViews.get(graph_view_id)
      return row ? { ...row, metadata: { ...row.metadata } } : null
    },

    findActiveSummary(workspace_id, scope, generation) {
      const key = projectionKey(workspace_id, scope, generation)
      for (const row of summaries.values()) {
        if (
          projectionKey(row.workspace_id, row.scope, row.generation) === key &&
          row.status === 'active'
        ) {
          return {
            ...row,
            citation_anchor_ids: [...row.citation_anchor_ids],
            metadata: { ...row.metadata },
          }
        }
      }
      return null
    },

    findActiveGraphView(workspace_id, scope, generation) {
      const key = projectionKey(workspace_id, scope, generation)
      for (const row of graphViews.values()) {
        if (
          projectionKey(row.workspace_id, row.scope, row.generation) === key &&
          row.status === 'active'
        ) {
          return { ...row, metadata: { ...row.metadata } }
        }
      }
      return null
    },

    listSummariesByProjection(workspace_id, scope, generation) {
      const key = projectionKey(workspace_id, scope, generation)
      return [...summaries.values()]
        .filter(
          (r) =>
            projectionKey(r.workspace_id, r.scope, r.generation) === key,
        )
        .map((r) => ({
          ...r,
          citation_anchor_ids: [...r.citation_anchor_ids],
          metadata: { ...r.metadata },
        }))
        .sort((a, b) => a.created_at.localeCompare(b.created_at))
    },

    listGraphViewsByProjection(workspace_id, scope, generation) {
      const key = projectionKey(workspace_id, scope, generation)
      return [...graphViews.values()]
        .filter(
          (r) =>
            projectionKey(r.workspace_id, r.scope, r.generation) === key,
        )
        .map((r) => ({ ...r, metadata: { ...r.metadata } }))
        .sort((a, b) => a.created_at.localeCompare(b.created_at))
    },

    markSummaryBuilt(summary_id, patch) {
      const row = requireSummary(summary_id)
      if (row.status !== 'pending') {
        throw new Error(
          `Summary ${summary_id} must be pending to build (was ${row.status})`,
        )
      }
      const updated: SummaryRecord = {
        ...row,
        citation_anchor_ids: [...patch.citation_anchor_ids],
        metadata: { ...row.metadata, ...patch.metadata, built: true },
        updated_at: nowIso(),
      }
      summaries.set(summary_id, updated)
      return {
        ...updated,
        citation_anchor_ids: [...updated.citation_anchor_ids],
        metadata: { ...updated.metadata },
      }
    },

    markGraphViewBuilt(graph_view_id, patch) {
      const row = requireGraphView(graph_view_id)
      if (row.status !== 'pending') {
        throw new Error(
          `Graph View ${graph_view_id} must be pending to build (was ${row.status})`,
        )
      }
      const updated: GraphViewRecord = {
        ...row,
        metadata: { ...row.metadata, ...patch.metadata, built: true },
        updated_at: nowIso(),
      }
      graphViews.set(graph_view_id, updated)
      return { ...updated, metadata: { ...updated.metadata } }
    },

    activateSummaryExclusive(summary_id) {
      const row = requireSummary(summary_id)
      if (row.status !== 'pending') {
        throw new Error(
          `Summary ${summary_id} must be pending to activate (was ${row.status})`,
        )
      }
      if (!row.metadata?.built) {
        throw new Error(
          `Summary ${summary_id} must be built before activate`,
        )
      }
      const key = projectionKey(row.workspace_id, row.scope, row.generation)
      const ts = nowIso()
      for (const [id, existing] of summaries) {
        if (
          id !== summary_id &&
          projectionKey(
            existing.workspace_id,
            existing.scope,
            existing.generation,
          ) === key &&
          existing.status === 'active'
        ) {
          summaries.set(id, {
            ...existing,
            status: 'obsolete',
            updated_at: ts,
          })
        }
      }
      const activated: SummaryRecord = {
        ...row,
        status: 'active',
        updated_at: ts,
      }
      summaries.set(summary_id, activated)
      return {
        ...activated,
        citation_anchor_ids: [...activated.citation_anchor_ids],
        metadata: { ...activated.metadata },
      }
    },

    activateGraphViewExclusive(graph_view_id) {
      const row = requireGraphView(graph_view_id)
      if (row.status !== 'pending') {
        throw new Error(
          `Graph View ${graph_view_id} must be pending to activate (was ${row.status})`,
        )
      }
      if (!row.metadata?.built) {
        throw new Error(
          `Graph View ${graph_view_id} must be built before activate`,
        )
      }
      const key = projectionKey(row.workspace_id, row.scope, row.generation)
      const ts = nowIso()
      for (const [id, existing] of graphViews) {
        if (
          id !== graph_view_id &&
          projectionKey(
            existing.workspace_id,
            existing.scope,
            existing.generation,
          ) === key &&
          existing.status === 'active'
        ) {
          graphViews.set(id, {
            ...existing,
            status: 'obsolete',
            updated_at: ts,
          })
        }
      }
      const activated: GraphViewRecord = {
        ...row,
        status: 'active',
        updated_at: ts,
      }
      graphViews.set(graph_view_id, activated)
      return { ...activated, metadata: { ...activated.metadata } }
    },

    markSummaryObsolete(summary_id) {
      const row = requireSummary(summary_id)
      if (row.status === 'obsolete') {
        return {
          ...row,
          citation_anchor_ids: [...row.citation_anchor_ids],
          metadata: { ...row.metadata },
        }
      }
      const updated: SummaryRecord = {
        ...row,
        status: 'obsolete',
        updated_at: nowIso(),
      }
      summaries.set(summary_id, updated)
      return {
        ...updated,
        citation_anchor_ids: [...updated.citation_anchor_ids],
        metadata: { ...updated.metadata },
      }
    },

    markGraphViewObsolete(graph_view_id) {
      const row = requireGraphView(graph_view_id)
      if (row.status === 'obsolete') {
        return { ...row, metadata: { ...row.metadata } }
      }
      const updated: GraphViewRecord = {
        ...row,
        status: 'obsolete',
        updated_at: nowIso(),
      }
      graphViews.set(graph_view_id, updated)
      return { ...updated, metadata: { ...updated.metadata } }
    },
  }
}
