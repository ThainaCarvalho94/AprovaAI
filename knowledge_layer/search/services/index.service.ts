/**
 * knowledge_layer/search/services/index.service — IndexService.
 *
 * PR-SR-04: lifecycle Embedding Active → pending → build → active → obsolete.
 * Derivado reconstruível em kl_search. Sem Search, Retrieval, Ranking ou IA.
 * Não escreve kl_core. Não altera EmbeddingService. Não gera embeddings.
 * Consome apenas embeddings active via EmbeddingRepositoryPort (read).
 */

import type { EmbeddingRepositoryPort } from '../internal/embedding-repository.port'
import type { IndexProvider } from '../internal/index-provider'
import type {
  SearchIndexRecord,
  SearchIndexRepositoryPort,
  SearchIndexViewType,
} from '../internal/search-index-repository.port'
import type { IndexServicePort } from '../ports/index.port'
import type {
  KlScheduleIndexInput,
  KlSearchIndexRef,
} from '../ports/public-types'
import {
  chunkRequired,
  embeddingActiveRequired,
  indexInvalidState,
  indexNotFound,
  projectionRequired,
} from './errors'

export type IndexServiceDeps = {
  repository: SearchIndexRepositoryPort
  /** Read-only: localiza Embedding Active. Nunca muta embeddings. */
  embeddings: EmbeddingRepositoryPort
  /**
   * Contrato opcional para futuros indexadores.
   * Sem provider real nesta PR — build é estrutural.
   */
  provider?: IndexProvider
  /** Injetável para testes determinísticos. */
  createId?: () => string
  /** Injetável para gerações determinísticas. */
  createGeneration?: () => string
}

function toRef(row: SearchIndexRecord): KlSearchIndexRef {
  return {
    index_id: row.search_index_id,
    workspace_id: row.workspace_id,
    document_id: row.document_id,
    version_id: row.version_id,
    chunk_id: row.chunk_id,
    scope: row.scope,
    view_type: row.view_type,
    index_generation: row.index_generation,
    status: row.status,
    embedding_id: row.embedding_id,
  }
}

function normalizeScope(scope: string | null | undefined): string | null {
  if (scope === undefined || scope === null || scope === '') return null
  return scope
}

function normalizeSpace(space: string | null | undefined): string | null {
  if (space === undefined || space === null || space === '') return null
  return space
}

function normalizeViewType(
  viewType: SearchIndexViewType | undefined,
): SearchIndexViewType {
  return viewType ?? 'structural'
}

function defaultId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `idx-${Date.now()}-${Math.random()}`
}

function defaultGeneration(): string {
  return `gen-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

export function createIndexService(deps: IndexServiceDeps): IndexServicePort {
  const { repository, embeddings } = deps
  const createId = deps.createId ?? defaultId
  const createGeneration = deps.createGeneration ?? defaultGeneration

  function requireProjectionFields(
    operation: string,
    input: KlScheduleIndexInput,
  ) {
    if (!input.workspace_id) {
      projectionRequired(operation, 'workspace_id')
    }
    if (!input.document_id) {
      projectionRequired(operation, 'document_id')
    }
    if (!input.version_id) {
      projectionRequired(operation, 'version_id')
    }
    if (!input.chunk_id) {
      chunkRequired(operation)
    }
  }

  function requireActiveEmbedding(
    operation: string,
    chunkId: string,
    semanticSpace: string | null,
  ) {
    const active = embeddings.findActive(chunkId, semanticSpace)
    if (!active || active.status !== 'active') {
      embeddingActiveRequired(operation, chunkId)
    }
    return active
  }

  async function scheduleIndex(
    input: KlScheduleIndexInput,
  ): Promise<KlSearchIndexRef> {
    requireProjectionFields('IndexService.scheduleIndex', input)
    const space = normalizeSpace(input.semantic_space)
    const activeEmbedding = requireActiveEmbedding(
      'IndexService.scheduleIndex',
      input.chunk_id,
      space,
    )

    const row = repository.insertPending({
      search_index_id: createId(),
      workspace_id: input.workspace_id,
      scope: normalizeScope(input.scope),
      version_id: input.version_id,
      document_id: input.document_id,
      chunk_id: input.chunk_id,
      view_type: normalizeViewType(input.view_type),
      index_generation: createGeneration(),
      embedding_id: activeEmbedding.embedding_id,
      metadata: {
        derived: true,
        rebuildable: true,
        pipeline: 'search-index',
        semantic_space: space,
        consumes_embedding: true,
        generates_embedding: false,
      },
    })
    return toRef(row)
  }

  async function buildIndex(indexId: string): Promise<KlSearchIndexRef> {
    const current = repository.findById(indexId)
    if (!current) indexNotFound(indexId)
    if (current.status !== 'pending') {
      indexInvalidState(indexId, 'pending', current.status)
    }

    let providerMeta: Record<string, unknown> = {
      provider: 'structural',
      engine_ref: 'structural://search-index/v1',
      index_payload: false,
    }

    if (deps.provider) {
      const built = await deps.provider.build({
        search_index_id: current.search_index_id,
        version_id: current.version_id,
        document_id: current.document_id,
        chunk_id: current.chunk_id,
        workspace_id: current.workspace_id,
        scope: current.scope,
        view_type: current.view_type,
        embedding_id: current.embedding_id,
        index_generation: current.index_generation ?? createGeneration(),
      })
      providerMeta = {
        ...built.metadata,
        engine_ref: built.engine_ref,
        index_payload: false,
      }
    }

    const row = repository.markBuilt(indexId, {
      metadata: {
        ...providerMeta,
        built: true,
      },
    })
    return toRef(row)
  }

  async function activateIndex(indexId: string): Promise<KlSearchIndexRef> {
    const current = repository.findById(indexId)
    if (!current) indexNotFound(indexId)
    if (current.status !== 'pending') {
      indexInvalidState(indexId, 'pending', current.status)
    }
    if (!current.metadata?.built) {
      indexInvalidState(indexId, 'built', 'not-built')
    }

    const row = repository.activateExclusive(indexId)
    return toRef(row)
  }

  async function obsoleteIndex(indexId: string): Promise<KlSearchIndexRef> {
    const current = repository.findById(indexId)
    if (!current) indexNotFound(indexId)
    const row = repository.markObsolete(indexId)
    return toRef(row)
  }

  async function rebuildIndex(
    input: KlScheduleIndexInput,
  ): Promise<KlSearchIndexRef> {
    requireProjectionFields('IndexService.rebuildIndex', input)
    const scheduled = await scheduleIndex(input)
    const built = await buildIndex(scheduled.index_id)
    return activateIndex(built.index_id)
  }

  return {
    scheduleIndex,
    buildIndex,
    activateIndex,
    obsoleteIndex,
    rebuildIndex,

    async ensureProjection(
      input: KlScheduleIndexInput,
    ): Promise<KlSearchIndexRef> {
      return rebuildIndex(input)
    },

    async rebuildForVersion(versionId: string): Promise<KlSearchIndexRef> {
      if (!versionId) {
        projectionRequired('IndexService.rebuildForVersion', 'version_id')
      }

      const actives = embeddings.listActiveByVersion(versionId)
      if (actives.length === 0) {
        embeddingActiveRequired('IndexService.rebuildForVersion', versionId)
      }

      const history = repository.listByVersion(versionId)
      const seeds = new Map<
        string,
        {
          workspace_id: string
          document_id: string
          chunk_id: string
          scope: string | null
          view_type: SearchIndexViewType
          semantic_space: string | null
        }
      >()

      for (const row of history) {
        if (!row.chunk_id) continue
        const emb = actives.find((a) => a.chunk_id === row.chunk_id)
        if (!emb) continue
        const key = [
          row.chunk_id,
          row.view_type,
          row.scope ?? '',
        ].join('|')
        if (!seeds.has(key)) {
          seeds.set(key, {
            workspace_id: row.workspace_id,
            document_id: row.document_id,
            chunk_id: row.chunk_id,
            scope: row.scope,
            view_type: row.view_type,
            semantic_space: emb.semantic_space,
          })
        }
      }

      if (seeds.size === 0) {
        projectionRequired(
          'IndexService.rebuildForVersion',
          'prior projection (use ensureProjection)',
        )
      }

      let last: KlSearchIndexRef | null = null
      for (const seed of seeds.values()) {
        last = await rebuildIndex({
          workspace_id: seed.workspace_id,
          document_id: seed.document_id,
          version_id: versionId,
          chunk_id: seed.chunk_id,
          scope: seed.scope,
          view_type: seed.view_type,
          semantic_space: seed.semantic_space,
        })
      }

      return last as KlSearchIndexRef
    },

    async obsolete(indexId: string): Promise<void> {
      await obsoleteIndex(indexId)
    },
  }
}
