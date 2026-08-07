/**
 * knowledge_layer/search/internal/embedding-repository.port — DerivedWrite (embedding).
 *
 * PR-SR-03: port interno para lifecycle em kl_search.embedding.
 * Search depende deste port — nunca importa repositories/ nem escreve kl_core.
 * Sem SQL neste módulo (adapter in-memory; SQL futuro fora do boundary Search).
 */

export type EmbeddingLifecycleStatus = 'pending' | 'active' | 'obsolete'

/** Registro derivado interno — espelha identidade/estado de kl_search.embedding. */
export type EmbeddingRecord = {
  embedding_id: string
  chunk_id: string
  version_id: string
  semantic_space: string | null
  model_ref: string | null
  status: EmbeddingLifecycleStatus
  metadata: Record<string, unknown>
  created_at: string
  updated_at: string
}

export type InsertPendingEmbeddingInput = {
  embedding_id: string
  chunk_id: string
  version_id: string
  semantic_space: string | null
  model_ref?: string | null
  metadata?: Record<string, unknown>
}

/**
 * Port de persistência derivada (subset DerivedWritePort — só Embedding).
 * Garante no máximo um active por (chunk_id, semantic_space).
 */
export type EmbeddingRepositoryPort = {
  insertPending(input: InsertPendingEmbeddingInput): EmbeddingRecord
  findById(embedding_id: string): EmbeddingRecord | null
  findActive(
    chunk_id: string,
    semantic_space: string | null,
  ): EmbeddingRecord | null
  listByChunk(chunk_id: string): EmbeddingRecord[]
  /** Embeddings active de uma Version (consumo read-only pelo Index Pipeline). */
  listActiveByVersion(version_id: string): EmbeddingRecord[]
  markGenerated(
    embedding_id: string,
    patch: { model_ref: string; metadata: Record<string, unknown> },
  ): EmbeddingRecord
  /**
   * Ativa o embedding e obsoleta o active anterior do mesmo (chunk, space).
   * Preserva histórico (append-only de linhas).
   */
  activateExclusive(embedding_id: string): EmbeddingRecord
  markObsolete(embedding_id: string): EmbeddingRecord
}

function spaceKey(semantic_space: string | null): string {
  return semantic_space ?? ''
}

function nowIso(): string {
  return new Date().toISOString()
}

/**
 * Adapter in-memory de kl_search.embedding — sem SQL, sem kl_core.
 * Materializa a constraint embedding_active_chunk_space_uq em memória.
 */
export function createInMemoryEmbeddingRepository(): EmbeddingRepositoryPort {
  const rows = new Map<string, EmbeddingRecord>()

  function requireRow(embedding_id: string): EmbeddingRecord {
    const row = rows.get(embedding_id)
    if (!row) {
      throw new Error(`Embedding not found: ${embedding_id}`)
    }
    return row
  }

  return {
    insertPending(input) {
      const ts = nowIso()
      const row: EmbeddingRecord = {
        embedding_id: input.embedding_id,
        chunk_id: input.chunk_id,
        version_id: input.version_id,
        semantic_space: input.semantic_space,
        model_ref: input.model_ref ?? null,
        status: 'pending',
        metadata: {
          ...(input.metadata ?? {}),
          version_id: input.version_id,
        },
        created_at: ts,
        updated_at: ts,
      }
      rows.set(row.embedding_id, row)
      return { ...row, metadata: { ...row.metadata } }
    },

    findById(embedding_id) {
      const row = rows.get(embedding_id)
      return row ? { ...row, metadata: { ...row.metadata } } : null
    },

    findActive(chunk_id, semantic_space) {
      const key = spaceKey(semantic_space)
      for (const row of rows.values()) {
        if (
          row.chunk_id === chunk_id &&
          spaceKey(row.semantic_space) === key &&
          row.status === 'active'
        ) {
          return { ...row, metadata: { ...row.metadata } }
        }
      }
      return null
    },

    listByChunk(chunk_id) {
      return [...rows.values()]
        .filter((r) => r.chunk_id === chunk_id)
        .map((r) => ({ ...r, metadata: { ...r.metadata } }))
        .sort((a, b) => a.created_at.localeCompare(b.created_at))
    },

    listActiveByVersion(version_id) {
      return [...rows.values()]
        .filter((r) => r.version_id === version_id && r.status === 'active')
        .map((r) => ({ ...r, metadata: { ...r.metadata } }))
        .sort((a, b) => a.created_at.localeCompare(b.created_at))
    },

    markGenerated(embedding_id, patch) {
      const row = requireRow(embedding_id)
      if (row.status !== 'pending') {
        throw new Error(
          `Embedding ${embedding_id} must be pending to generate (was ${row.status})`,
        )
      }
      const updated: EmbeddingRecord = {
        ...row,
        model_ref: patch.model_ref,
        metadata: { ...row.metadata, ...patch.metadata },
        updated_at: nowIso(),
      }
      rows.set(embedding_id, updated)
      return { ...updated, metadata: { ...updated.metadata } }
    },

    activateExclusive(embedding_id) {
      const row = requireRow(embedding_id)
      if (row.status !== 'pending') {
        throw new Error(
          `Embedding ${embedding_id} must be pending to activate (was ${row.status})`,
        )
      }
      const key = spaceKey(row.semantic_space)
      const ts = nowIso()
      for (const [id, existing] of rows) {
        if (
          id !== embedding_id &&
          existing.chunk_id === row.chunk_id &&
          spaceKey(existing.semantic_space) === key &&
          existing.status === 'active'
        ) {
          rows.set(id, { ...existing, status: 'obsolete', updated_at: ts })
        }
      }
      const activated: EmbeddingRecord = {
        ...row,
        status: 'active',
        updated_at: ts,
      }
      rows.set(embedding_id, activated)
      return { ...activated, metadata: { ...activated.metadata } }
    },

    markObsolete(embedding_id) {
      const row = requireRow(embedding_id)
      if (row.status === 'obsolete') {
        return { ...row, metadata: { ...row.metadata } }
      }
      const updated: EmbeddingRecord = {
        ...row,
        status: 'obsolete',
        updated_at: nowIso(),
      }
      rows.set(embedding_id, updated)
      return { ...updated, metadata: { ...updated.metadata } }
    },
  }
}
