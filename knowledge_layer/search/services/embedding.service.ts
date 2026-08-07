/**
 * knowledge_layer/search/services/embedding.service — EmbeddingService.
 *
 * PR-SR-03: lifecycle Freeze → pending → generate → active → obsolete.
 * Derivado reconstruível em kl_search. Sem Search, Retrieval, Ranking ou IA.
 * Não escreve kl_core. Não conhece providers reais (usa EmbeddingProvider).
 */

import type { EmbeddingProvider } from '../internal/embedding-provider'
import type { EmbeddingRepositoryPort } from '../internal/embedding-repository.port'
import type { EmbeddingRecord } from '../internal/embedding-repository.port'
import type { ProcessingSignalPort } from '../internal/processing-signal.port'
import type { EmbeddingServicePort } from '../ports/embedding.port'
import type {
  KlEmbeddingRef,
  KlScheduleEmbeddingInput,
} from '../ports/public-types'
import {
  chunkRequired,
  embeddingInvalidState,
  embeddingNotFound,
  freezeRequired,
} from './errors'

export type EmbeddingServiceDeps = {
  repository: EmbeddingRepositoryPort
  provider: EmbeddingProvider
  freezeSignals: ProcessingSignalPort
  /** Injetável para testes determinísticos. */
  createId?: () => string
}

function toRef(row: EmbeddingRecord): KlEmbeddingRef {
  return {
    embedding_id: row.embedding_id,
    chunk_id: row.chunk_id,
    version_id: row.version_id,
    semantic_space: row.semantic_space,
    status: row.status,
    model_ref: row.model_ref,
  }
}

function normalizeSpace(space: string | null | undefined): string | null {
  if (space === undefined || space === null || space === '') return null
  return space
}

function defaultId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `emb-${Date.now()}-${Math.random()}`
}

export function createEmbeddingService(
  deps: EmbeddingServiceDeps,
): EmbeddingServicePort {
  const { repository, provider, freezeSignals } = deps
  const createId = deps.createId ?? defaultId

  function assertFrozen(operation: string, versionId: string) {
    if (!freezeSignals.hasFreezeCompleted(versionId)) {
      freezeRequired(operation, versionId)
    }
  }

  function requireChunk(operation: string, chunkId: string) {
    if (!chunkId) chunkRequired(operation)
  }

  async function scheduleEmbedding(
    input: KlScheduleEmbeddingInput,
  ): Promise<KlEmbeddingRef> {
    requireChunk('EmbeddingService.scheduleEmbedding', input.chunk_id)
    assertFrozen('EmbeddingService.scheduleEmbedding', input.version_id)

    const row = repository.insertPending({
      embedding_id: createId(),
      chunk_id: input.chunk_id,
      version_id: input.version_id,
      semantic_space: normalizeSpace(input.semantic_space),
      metadata: {
        derived: true,
        rebuildable: true,
        pipeline: 'embedding',
      },
    })
    return toRef(row)
  }

  async function generateEmbedding(
    embeddingId: string,
  ): Promise<KlEmbeddingRef> {
    const current = repository.findById(embeddingId)
    if (!current) embeddingNotFound(embeddingId)
    if (current.status !== 'pending') {
      embeddingInvalidState(embeddingId, 'pending', current.status)
    }

    const generated = await provider.generate({
      chunk_id: current.chunk_id,
      version_id: current.version_id,
      embedding_id: current.embedding_id,
      semantic_space: current.semantic_space,
    })

    const row = repository.markGenerated(embeddingId, {
      model_ref: generated.model_ref,
      metadata: {
        ...generated.metadata,
        dimensions: generated.dimensions,
        generated: true,
        vector_payload: false,
      },
    })
    return toRef(row)
  }

  async function activateEmbedding(
    embeddingId: string,
  ): Promise<KlEmbeddingRef> {
    const current = repository.findById(embeddingId)
    if (!current) embeddingNotFound(embeddingId)
    if (current.status !== 'pending') {
      embeddingInvalidState(embeddingId, 'pending', current.status)
    }
    if (!current.metadata?.generated) {
      embeddingInvalidState(embeddingId, 'generated', 'not-generated')
    }

    const row = repository.activateExclusive(embeddingId)
    return toRef(row)
  }

  async function obsoleteEmbedding(
    embeddingId: string,
  ): Promise<KlEmbeddingRef> {
    const current = repository.findById(embeddingId)
    if (!current) embeddingNotFound(embeddingId)
    const row = repository.markObsolete(embeddingId)
    return toRef(row)
  }

  async function rebuildEmbedding(
    input: KlScheduleEmbeddingInput,
  ): Promise<KlEmbeddingRef> {
    requireChunk('EmbeddingService.rebuildEmbedding', input.chunk_id)
    assertFrozen('EmbeddingService.rebuildEmbedding', input.version_id)

    const scheduled = await scheduleEmbedding(input)
    const generated = await generateEmbedding(scheduled.embedding_id)
    return activateEmbedding(generated.embedding_id)
  }

  return {
    onFreeze(versionId: string) {
      if (!versionId) return
      freezeSignals.notifyFreeze({
        type: 'VersionReady',
        version_id: versionId,
      })
    },

    scheduleEmbedding,
    generateEmbedding,
    activateEmbedding,
    obsoleteEmbedding,
    rebuildEmbedding,

    async ensureForChunk(
      chunkId: string,
      versionId: string,
      semanticSpace?: string | null,
    ): Promise<KlEmbeddingRef> {
      return rebuildEmbedding({
        chunk_id: chunkId,
        version_id: versionId,
        semantic_space: semanticSpace,
      })
    },

    async obsolete(embeddingId: string): Promise<void> {
      await obsoleteEmbedding(embeddingId)
    },
  }
}
