/**
 * knowledge_layer/search/internal/search-index-repository.port — DerivedWrite (index).
 *
 * PR-SR-04: port interno para lifecycle em kl_search.search_index.
 * PR-SR-05: listActiveInScope para Retrieval (somente active).
 * Search depende deste port — nunca importa repositories/ nem escreve kl_core.
 * Sem SQL neste módulo (adapter in-memory; SQL futuro fora do boundary Search).
 */

export type SearchIndexLifecycleStatus = 'pending' | 'active' | 'obsolete'

export type SearchIndexViewType = 'lexical' | 'filtered' | 'structural'

/** Registro derivado interno — espelha identidade/estado de kl_search.search_index. */
export type SearchIndexRecord = {
  search_index_id: string
  workspace_id: string
  scope: string | null
  version_id: string
  document_id: string
  chunk_id: string | null
  view_type: SearchIndexViewType
  index_generation: string | null
  /** Embedding active consumido na criação — rastreio; não é coluna física canônica. */
  embedding_id: string
  status: SearchIndexLifecycleStatus
  metadata: Record<string, unknown>
  created_at: string
  updated_at: string
}

export type InsertPendingSearchIndexInput = {
  search_index_id: string
  workspace_id: string
  scope: string | null
  version_id: string
  document_id: string
  chunk_id: string | null
  view_type: SearchIndexViewType
  index_generation: string
  embedding_id: string
  metadata?: Record<string, unknown>
}

/**
 * Port de persistência derivada (subset DerivedWritePort — só Search Index).
 * Garante no máximo um active por projeção
 * (version_id, view_type, scope, chunk_id).
 */
export type SearchIndexRepositoryPort = {
  insertPending(input: InsertPendingSearchIndexInput): SearchIndexRecord
  findById(search_index_id: string): SearchIndexRecord | null
  findActive(projection: {
    version_id: string
    view_type: SearchIndexViewType
    scope: string | null
    chunk_id: string | null
  }): SearchIndexRecord | null
  listByVersion(version_id: string): SearchIndexRecord[]
  listByProjection(projection: {
    version_id: string
    view_type: SearchIndexViewType
    scope: string | null
    chunk_id: string | null
  }): SearchIndexRecord[]
  /**
   * Índices active no workspace/scope — Retrieval Engine (PR-SR-05).
   * Nunca retorna pending nem obsolete.
   */
  listActiveInScope(filter: {
    workspace_id: string
    scope: string | null
  }): SearchIndexRecord[]
  markBuilt(
    search_index_id: string,
    patch: { metadata: Record<string, unknown> },
  ): SearchIndexRecord
  /**
   * Ativa o índice e obsoleta o active anterior da mesma projeção.
   * Preserva histórico (append-only de linhas).
   */
  activateExclusive(search_index_id: string): SearchIndexRecord
  markObsolete(search_index_id: string): SearchIndexRecord
}

function scopeKey(scope: string | null): string {
  return scope ?? ''
}

function chunkKey(chunk_id: string | null): string {
  return chunk_id ?? '00000000-0000-0000-0000-000000000000'
}

function projectionKey(p: {
  version_id: string
  view_type: SearchIndexViewType
  scope: string | null
  chunk_id: string | null
}): string {
  return [
    p.version_id,
    p.view_type,
    scopeKey(p.scope),
    chunkKey(p.chunk_id),
  ].join('|')
}

function nowIso(): string {
  return new Date().toISOString()
}

/**
 * Adapter in-memory de kl_search.search_index — sem SQL, sem kl_core.
 * Materializa a constraint search_index_active_projection_uq em memória.
 */
export function createInMemorySearchIndexRepository(): SearchIndexRepositoryPort {
  const rows = new Map<string, SearchIndexRecord>()

  function requireRow(search_index_id: string): SearchIndexRecord {
    const row = rows.get(search_index_id)
    if (!row) {
      throw new Error(`Search index not found: ${search_index_id}`)
    }
    return row
  }

  function matchesProjection(
    row: SearchIndexRecord,
    projection: {
      version_id: string
      view_type: SearchIndexViewType
      scope: string | null
      chunk_id: string | null
    },
  ): boolean {
    return (
      projectionKey(row) ===
      projectionKey({
        version_id: projection.version_id,
        view_type: projection.view_type,
        scope: projection.scope,
        chunk_id: projection.chunk_id,
      })
    )
  }

  return {
    insertPending(input) {
      const ts = nowIso()
      const row: SearchIndexRecord = {
        search_index_id: input.search_index_id,
        workspace_id: input.workspace_id,
        scope: input.scope,
        version_id: input.version_id,
        document_id: input.document_id,
        chunk_id: input.chunk_id,
        view_type: input.view_type,
        index_generation: input.index_generation,
        embedding_id: input.embedding_id,
        status: 'pending',
        metadata: {
          ...(input.metadata ?? {}),
          embedding_id: input.embedding_id,
          derived: true,
          rebuildable: true,
          pipeline: 'search-index',
        },
        created_at: ts,
        updated_at: ts,
      }
      rows.set(row.search_index_id, row)
      return { ...row, metadata: { ...row.metadata } }
    },

    findById(search_index_id) {
      const row = rows.get(search_index_id)
      return row ? { ...row, metadata: { ...row.metadata } } : null
    },

    findActive(projection) {
      for (const row of rows.values()) {
        if (row.status === 'active' && matchesProjection(row, projection)) {
          return { ...row, metadata: { ...row.metadata } }
        }
      }
      return null
    },

    listByVersion(version_id) {
      return [...rows.values()]
        .filter((r) => r.version_id === version_id)
        .map((r) => ({ ...r, metadata: { ...r.metadata } }))
        .sort((a, b) => a.created_at.localeCompare(b.created_at))
    },

    listByProjection(projection) {
      return [...rows.values()]
        .filter((r) => matchesProjection(r, projection))
        .map((r) => ({ ...r, metadata: { ...r.metadata } }))
        .sort((a, b) => a.created_at.localeCompare(b.created_at))
    },

    listActiveInScope(filter) {
      return [...rows.values()]
        .filter(
          (r) =>
            r.status === 'active' &&
            r.workspace_id === filter.workspace_id &&
            scopeKey(r.scope) === scopeKey(filter.scope),
        )
        .map((r) => ({ ...r, metadata: { ...r.metadata } }))
        .sort((a, b) => a.created_at.localeCompare(b.created_at))
    },

    markBuilt(search_index_id, patch) {
      const row = requireRow(search_index_id)
      if (row.status !== 'pending') {
        throw new Error(
          `Search index ${search_index_id} must be pending to build (was ${row.status})`,
        )
      }
      const updated: SearchIndexRecord = {
        ...row,
        metadata: { ...row.metadata, ...patch.metadata, built: true },
        updated_at: nowIso(),
      }
      rows.set(search_index_id, updated)
      return { ...updated, metadata: { ...updated.metadata } }
    },

    activateExclusive(search_index_id) {
      const row = requireRow(search_index_id)
      if (row.status !== 'pending') {
        throw new Error(
          `Search index ${search_index_id} must be pending to activate (was ${row.status})`,
        )
      }
      const ts = nowIso()
      for (const [id, existing] of rows) {
        if (
          id !== search_index_id &&
          existing.status === 'active' &&
          matchesProjection(existing, row)
        ) {
          rows.set(id, { ...existing, status: 'obsolete', updated_at: ts })
        }
      }
      const activated: SearchIndexRecord = {
        ...row,
        status: 'active',
        updated_at: ts,
      }
      rows.set(search_index_id, activated)
      return { ...activated, metadata: { ...activated.metadata } }
    },

    markObsolete(search_index_id) {
      const row = requireRow(search_index_id)
      if (row.status === 'obsolete') {
        return { ...row, metadata: { ...row.metadata } }
      }
      const updated: SearchIndexRecord = {
        ...row,
        status: 'obsolete',
        updated_at: nowIso(),
      }
      rows.set(search_index_id, updated)
      return { ...updated, metadata: { ...updated.metadata } }
    },
  }
}
