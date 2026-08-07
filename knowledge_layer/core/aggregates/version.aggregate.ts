/**
 * Aggregate Root: Knowledge Version (PR-KL-03).
 *
 * Principal Aggregate Root canônico para preparação e Freeze.
 * Após ready: append-only — conteúdo imutável; alteração estrutural exige nova Version.
 *
 * Filhos: Chunks (composição). Asset permanece interno (não superfície).
 */

import type {
  KlChunkRow,
  KlPublicationStateVersion,
  KlVersionRow,
} from '../../types/persistence'
import {
  assertCanFreeze,
  assertVersionTransition,
  KL_VERSION_IMMUTABLE_FIELDS,
} from '../freeze-rules'
import {
  KlInvariantError,
  isVersionFrozen,
  isVersionReady,
} from '../invariants'

export type KlVersionSnapshot = Pick<
  KlVersionRow,
  | 'version_id'
  | 'document_id'
  | 'version_number'
  | 'publication_state'
  | 'content_hash'
  | 'metadata'
>

export type KlCreateVersionDraftInput = {
  version_id: string
  document_id: string
  version_number: number
  content_hash?: string | null
  metadata?: Record<string, unknown>
}

export type KlVersionContentPatch = {
  content_hash?: string | null
  metadata?: Record<string, unknown>
}

/** Cria Version em draft — única forma de nascer um Aggregate Version. */
export function createVersionDraft(
  input: KlCreateVersionDraftInput,
): KlVersionSnapshot {
  if (input.version_number < 1) {
    throw new KlInvariantError(
      'VERSION_STRUCTURAL_IMMUTABLE',
      'version_number deve ser >= 1',
    )
  }
  return {
    version_id: input.version_id,
    document_id: input.document_id,
    version_number: input.version_number,
    publication_state: 'draft',
    content_hash: input.content_hash ?? null,
    metadata: input.metadata ?? {},
  }
}

/** draft → processing (início da preparação canônica). */
export function transitionVersionToProcessing(
  version: KlVersionSnapshot,
): KlVersionSnapshot {
  assertVersionTransition(version.publication_state, 'processing')
  return { ...version, publication_state: 'processing' }
}

/**
 * Freeze: processing → ready.
 * Congela conteúdo e Chunks. ready nunca volta a draft/processing.
 */
export function freezeVersion(version: KlVersionSnapshot): KlVersionSnapshot {
  assertCanFreeze(version.publication_state)
  assertVersionTransition(version.publication_state, 'ready')
  return { ...version, publication_state: 'ready' }
}

/** Pós-ready: apenas papéis de ciclo (superseded | deprecated). */
export function transitionFrozenVersion(
  version: KlVersionSnapshot,
  to: Extract<KlPublicationStateVersion, 'superseded' | 'deprecated'>,
): KlVersionSnapshot {
  assertVersionTransition(version.publication_state, to)
  return { ...version, publication_state: to }
}

/** Conteúdo mutável somente antes do Freeze. */
export function assertVersionContentMutable(version: KlVersionSnapshot): void {
  if (isVersionFrozen(version.publication_state)) {
    throw new KlInvariantError(
      'VERSION_CONTENT_IMMUTABLE',
      `Version ${version.version_id} está frozen (${version.publication_state}); conteúdo imutável`,
    )
  }
}

/** Estrutura (document_id, version_number) nunca muda após criação. */
export function assertVersionStructuralStable(
  before: KlVersionSnapshot,
  after: KlVersionSnapshot,
): void {
  if (before.version_id !== after.version_id) {
    throw new KlInvariantError(
      'VERSION_STRUCTURAL_IMMUTABLE',
      'version_id é identidade imutável',
    )
  }
  if (before.document_id !== after.document_id) {
    throw new KlInvariantError(
      'VERSION_STRUCTURAL_IMMUTABLE',
      'document_id da Version não pode ser alterado',
    )
  }
  if (before.version_number !== after.version_number) {
    throw new KlInvariantError(
      'VERSION_STRUCTURAL_IMMUTABLE',
      'version_number é ordinal estável; alteração exige nova Version',
    )
  }
}

/**
 * Aplica patch de conteúdo apenas se a Version não estiver frozen.
 * Após ready, qualquer alteração de conteúdo/hash é proibida (append-only).
 */
export function applyVersionContentPatch(
  version: KlVersionSnapshot,
  patch: KlVersionContentPatch,
): KlVersionSnapshot {
  assertVersionContentMutable(version)
  return {
    ...version,
    content_hash:
      patch.content_hash !== undefined ? patch.content_hash : version.content_hash,
    metadata: patch.metadata !== undefined ? patch.metadata : version.metadata,
  }
}

/**
 * Detecta tentativa de UPDATE de conteúdo/estrutura em Version frozen.
 * Usado por contratos de repositório e testes AT-05.
 */
export function assertVersionUpdateAllowed(
  before: KlVersionSnapshot,
  after: KlVersionSnapshot,
): void {
  assertVersionStructuralStable(before, after)

  if (!isVersionFrozen(before.publication_state)) {
    if (before.publication_state !== after.publication_state) {
      assertVersionTransition(
        before.publication_state,
        after.publication_state,
      )
    }
    return
  }

  for (const field of KL_VERSION_IMMUTABLE_FIELDS) {
    if (before[field] !== after[field]) {
      throw new KlInvariantError(
        'VERSION_CONTENT_IMMUTABLE',
        `UPDATE de ${field} proibido após Freeze (${before.publication_state})`,
      )
    }
  }

  if (
    JSON.stringify(before.metadata) !== JSON.stringify(after.metadata)
  ) {
    throw new KlInvariantError(
      'VERSION_CONTENT_IMMUTABLE',
      'metadata da Version frozen é imutável',
    )
  }

  if (before.publication_state !== after.publication_state) {
    assertVersionTransition(before.publication_state, after.publication_state)
  }
}

/**
 * Alterações estruturais (re-chunk, novo hash canônico) exigem nova Version.
 * Nunca mutam a Version ready existente.
 */
export function requireNewVersionForStructuralChange(
  version: KlVersionSnapshot,
): never {
  if (isVersionReady(version.publication_state) || isVersionFrozen(version.publication_state)) {
    throw new KlInvariantError(
      'VERSION_APPEND_ONLY',
      `Version ${version.version_id} está ${version.publication_state}; alterações estruturais exigem nova Version (append-only)`,
    )
  }
  throw new KlInvariantError(
    'VERSION_APPEND_ONLY',
    'Alteração estrutural deve criar nova Version',
  )
}

/** Predicado: Version apta a ser current (cutover). */
export function canBecomeCurrent(version: KlVersionSnapshot): boolean {
  return isVersionReady(version.publication_state)
}

export function assertCanBecomeCurrent(version: KlVersionSnapshot): void {
  if (!canBecomeCurrent(version)) {
    throw new KlInvariantError(
      'VERSION_NOT_READY',
      `Somente Version ready pode ser current; estado: ${version.publication_state}`,
    )
  }
}

/** Chunks da Version — composição do Aggregate (leitura de fronteira). */
export type KlVersionAggregateView = {
  root: KlVersionSnapshot
  chunks: readonly KlChunkRow[]
}

export const KL_VERSION_AGGREGATE = {
  root: 'version' as const,
  children: ['chunk'] as const,
  internalAssociated: ['asset'] as const,
  freezeState: 'ready' as const,
  appendOnlyAfterFreeze: true as const,
} as const
