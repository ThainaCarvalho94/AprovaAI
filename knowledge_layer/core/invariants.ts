/**
 * knowledge_layer/core/invariants — erros e predicados de domínio (PR-KL-03).
 *
 * Oráculo: KL-02 §6 Aggregates · KL-02A.2 §3 Lifecycle · KL-03.3 imutabilidade.
 * Sem I/O. Sem pipeline. Sem Search.
 */

import type {
  KlPublicationStateDocument,
  KlPublicationStateVersion,
} from '../types/persistence'

export type KlInvariantCode =
  | 'VERSION_CONTENT_IMMUTABLE'
  | 'VERSION_STRUCTURAL_IMMUTABLE'
  | 'VERSION_TRANSITION_FORBIDDEN'
  | 'VERSION_NOT_READY'
  | 'VERSION_APPEND_ONLY'
  | 'DOCUMENT_MULTIPLE_CURRENT'
  | 'DOCUMENT_CURRENT_WRONG_DOCUMENT'
  | 'DOCUMENT_TRANSITION_FORBIDDEN'
  | 'CHUNK_OWNERSHIP'
  | 'CHUNK_REASSIGNMENT'
  | 'CHUNK_ORDERING'
  | 'CHUNK_VERSION_FROZEN'
  | 'SOFT_DELETE_ONLY'
  | 'ASSET_INTERNAL_ONLY'

export class KlInvariantError extends Error {
  readonly code: KlInvariantCode

  constructor(code: KlInvariantCode, message: string) {
    super(message)
    this.name = 'KlInvariantError'
    this.code = code
  }
}

/** Estados em que o conteúdo da Version está congelado (Freeze efetivo). */
export const KL_VERSION_FROZEN_STATES: readonly KlPublicationStateVersion[] = [
  'ready',
  'superseded',
  'deprecated',
] as const

export function isVersionFrozen(
  state: KlPublicationStateVersion,
): boolean {
  return (KL_VERSION_FROZEN_STATES as readonly string[]).includes(state)
}

export function isVersionReady(state: KlPublicationStateVersion): boolean {
  return state === 'ready'
}

export function assertNeverState(state: never): never {
  throw new KlInvariantError(
    'VERSION_TRANSITION_FORBIDDEN',
    `Estado de publicação desconhecido: ${String(state)}`,
  )
}

export type KlSoftDeleteTarget = {
  deleted_at: string | null
  publication_state?: KlPublicationStateDocument | string
}
