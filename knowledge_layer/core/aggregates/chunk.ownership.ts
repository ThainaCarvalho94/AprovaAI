/**
 * Chunk ownership — composição do Aggregate Version (PR-KL-03).
 *
 * - Chunk pertence exatamente a uma Version.
 * - Proibida reassociação entre Versions.
 * - Ordering preservado por position (única por Version).
 * - Após Freeze da Version: Chunks imutáveis.
 */

import type { KlChunkRow } from '../../types/persistence'
import {
  KlInvariantError,
  isVersionFrozen,
} from '../invariants'
import type { KlVersionSnapshot } from './version.aggregate'

export type KlChunkSnapshot = Pick<
  KlChunkRow,
  'chunk_id' | 'version_id' | 'content' | 'position' | 'metadata'
>

export type KlCreateChunkInput = {
  chunk_id: string
  version_id: string
  content: string
  position: number
  metadata?: Record<string, unknown>
}

export function createChunk(
  version: KlVersionSnapshot,
  input: KlCreateChunkInput,
): KlChunkSnapshot {
  if (isVersionFrozen(version.publication_state)) {
    throw new KlInvariantError(
      'CHUNK_VERSION_FROZEN',
      `Não é possível criar Chunk em Version frozen (${version.publication_state})`,
    )
  }
  if (input.version_id !== version.version_id) {
    throw new KlInvariantError(
      'CHUNK_OWNERSHIP',
      'Chunk.version_id deve coincidir com a Version Aggregate Root',
    )
  }
  if (input.position < 0) {
    throw new KlInvariantError(
      'CHUNK_ORDERING',
      'position deve ser >= 0',
    )
  }
  return {
    chunk_id: input.chunk_id,
    version_id: version.version_id,
    content: input.content,
    position: input.position,
    metadata: input.metadata ?? {},
  }
}

/** Ownership: Chunk ⊂ exatamente uma Version. */
export function assertChunkBelongsToVersion(
  chunk: KlChunkSnapshot,
  versionId: string,
): void {
  if (chunk.version_id !== versionId) {
    throw new KlInvariantError(
      'CHUNK_OWNERSHIP',
      `Chunk ${chunk.chunk_id} pertence a ${chunk.version_id}, não a ${versionId}`,
    )
  }
}

/** Reassociação entre Versions é proibida em qualquer estado. */
export function assertChunkNotReassigned(
  before: KlChunkSnapshot,
  after: KlChunkSnapshot,
): void {
  if (before.chunk_id !== after.chunk_id) {
    throw new KlInvariantError(
      'CHUNK_OWNERSHIP',
      'chunk_id é identidade imutável',
    )
  }
  if (before.version_id !== after.version_id) {
    throw new KlInvariantError(
      'CHUNK_REASSIGNMENT',
      `Reassociação de Chunk proibida: ${before.version_id} → ${after.version_id}`,
    )
  }
}

/** Após Freeze: conteúdo, position e metadata do Chunk são imutáveis. */
export function assertChunkMutable(
  version: KlVersionSnapshot,
  _chunk: KlChunkSnapshot,
): void {
  if (isVersionFrozen(version.publication_state)) {
    throw new KlInvariantError(
      'CHUNK_VERSION_FROZEN',
      `Chunk imutável — Version ${version.version_id} está frozen (${version.publication_state})`,
    )
  }
}

export function assertChunkUpdateAllowed(
  version: KlVersionSnapshot,
  before: KlChunkSnapshot,
  after: KlChunkSnapshot,
): void {
  assertChunkNotReassigned(before, after)
  assertChunkBelongsToVersion(before, version.version_id)
  if (isVersionFrozen(version.publication_state)) {
    if (
      before.content !== after.content ||
      before.position !== after.position ||
      JSON.stringify(before.metadata) !== JSON.stringify(after.metadata)
    ) {
      throw new KlInvariantError(
        'CHUNK_VERSION_FROZEN',
        'UPDATE de Chunk proibido após Freeze da Version',
      )
    }
  }
}

/**
 * Preserva ordering: positions únicas e estáveis dentro da Version.
 */
export function assertChunkOrdering(
  chunks: readonly KlChunkSnapshot[],
): void {
  const seen = new Set<number>()
  for (const chunk of chunks) {
    if (chunk.position < 0) {
      throw new KlInvariantError(
        'CHUNK_ORDERING',
        `position inválida: ${chunk.position}`,
      )
    }
    if (seen.has(chunk.position)) {
      throw new KlInvariantError(
        'CHUNK_ORDERING',
        `position duplicada na Version: ${chunk.position}`,
      )
    }
    seen.add(chunk.position)
  }
}

/** Todas as Chunks de um conjunto devem compartilhar a mesma Version. */
export function assertUniformChunkOwnership(
  versionId: string,
  chunks: readonly KlChunkSnapshot[],
): void {
  for (const chunk of chunks) {
    assertChunkBelongsToVersion(chunk, versionId)
  }
  assertChunkOrdering(chunks)
}

export const KL_CHUNK_OWNERSHIP = {
  parentAggregate: 'version' as const,
  cardinality: 'exactly-one-version' as const,
  reassignment: 'forbidden' as const,
  orderingField: 'position' as const,
  freezesWithParent: true as const,
} as const
