/**
 * Aggregate Root: Knowledge Document (PR-KL-03).
 *
 * Consistência: exatamente uma current_version (papel 0..1); cutover só por regras.
 * Conteúdo mutável via nova Version — nunca in-place em Version ready.
 * Soft delete padrão; preserva trilha histórica (Versions/Chunks).
 */

import type {
  KlDocumentRow,
  KlPublicationStateDocument,
} from '../../types/persistence'
import { assertDocumentTransition } from '../freeze-rules'
import { KlInvariantError } from '../invariants'
import {
  assertCanBecomeCurrent,
  type KlVersionSnapshot,
} from './version.aggregate'

export type KlDocumentSnapshot = Pick<
  KlDocumentRow,
  | 'document_id'
  | 'workspace_id'
  | 'source_id'
  | 'current_version_id'
  | 'title'
  | 'document_type'
  | 'scope'
  | 'publication_state'
  | 'metadata'
  | 'deleted_at'
>

export type KlCreateDocumentInput = {
  document_id: string
  workspace_id: string
  source_id: string
  title: string
  document_type: string
  scope?: string | null
  metadata?: Record<string, unknown>
}

export function createDocument(input: KlCreateDocumentInput): KlDocumentSnapshot {
  return {
    document_id: input.document_id,
    workspace_id: input.workspace_id,
    source_id: input.source_id,
    current_version_id: null,
    title: input.title,
    document_type: input.document_type,
    scope: input.scope ?? null,
    publication_state: 'draft',
    metadata: input.metadata ?? {},
    deleted_at: null,
  }
}

export function transitionDocumentState(
  document: KlDocumentSnapshot,
  to: KlPublicationStateDocument,
): KlDocumentSnapshot {
  assertDocumentTransition(document.publication_state, to)
  return { ...document, publication_state: to }
}

/**
 * Invariante: no máximo uma current_version por Document.
 * Representação canônica = um único ponteiro current_version_id.
 */
export function assertSingleCurrent(document: KlDocumentSnapshot): void {
  const id = document.current_version_id
  if (id !== null && typeof id !== 'string') {
    throw new KlInvariantError(
      'DOCUMENT_MULTIPLE_CURRENT',
      'current_version_id inválido — Document admite no máximo uma current',
    )
  }
}

/**
 * Impede representação com múltiplas currents (ex.: lista paralela em adapter).
 */
export function assertUniqueCurrentAmong(
  documentId: string,
  currentVersionIds: readonly (string | null | undefined)[],
): void {
  const defined = currentVersionIds.filter(
    (id): id is string => typeof id === 'string' && id.length > 0,
  )
  if (defined.length > 1) {
    throw new KlInvariantError(
      'DOCUMENT_MULTIPLE_CURRENT',
      `Document ${documentId} não pode ter múltiplas current_version`,
    )
  }
}

/**
 * Cutover controlado: troca current somente para Version ready do mesmo Document.
 * Não muta conteúdo da Version anterior (append-only).
 * Promove Document draft|processing → ready quando aplicável.
 */
export function setCurrentVersion(
  document: KlDocumentSnapshot,
  version: KlVersionSnapshot,
): KlDocumentSnapshot {
  if (document.deleted_at !== null || document.publication_state === 'deleted') {
    throw new KlInvariantError(
      'DOCUMENT_TRANSITION_FORBIDDEN',
      'Document soft-deleted não aceita cutover de current',
    )
  }
  if (version.document_id !== document.document_id) {
    throw new KlInvariantError(
      'DOCUMENT_CURRENT_WRONG_DOCUMENT',
      'current_version deve pertencer ao mesmo Document',
    )
  }
  assertCanBecomeCurrent(version)

  let state: KlPublicationStateDocument = document.publication_state
  if (state === 'draft') {
    assertDocumentTransition(state, 'processing')
    state = 'processing'
  }
  if (state === 'processing') {
    assertDocumentTransition(state, 'ready')
    state = 'ready'
  }

  const next: KlDocumentSnapshot = {
    ...document,
    current_version_id: version.version_id,
    publication_state: state,
  }
  assertSingleCurrent(next)
  assertUniqueCurrentAmong(document.document_id, [next.current_version_id])
  return next
}

/** Alias semântico do cutover (KL-04.1 etapa 10 — regra de domínio apenas). */
export const cutoverCurrentVersion = setCurrentVersion

/**
 * Soft delete padrão — não apaga Versions/Chunks (trilha para Citations futuras).
 * Hard delete não é caminho default do domínio.
 */
export function softDeleteDocument(
  document: KlDocumentSnapshot,
  deletedAtIso: string,
): KlDocumentSnapshot {
  if (document.deleted_at !== null || document.publication_state === 'deleted') {
    return document
  }

  let state: KlPublicationStateDocument = document.publication_state
  if (state === 'ready') {
    assertDocumentTransition(state, 'deprecated')
    state = 'deprecated'
  }
  if (state === 'deprecated') {
    assertDocumentTransition(state, 'deleted')
    state = 'deleted'
  } else if (state === 'draft' || state === 'processing') {
    state = 'deleted'
  }

  return {
    ...document,
    publication_state: state,
    deleted_at: deletedAtIso,
  }
}

/** Hard delete é proibido como caminho default. */
export function assertSoftDeleteOnly(): never {
  throw new KlInvariantError(
    'SOFT_DELETE_ONLY',
    'Hard delete não é caminho default; use soft delete (deleted_at / publication_state=deleted)',
  )
}

export const KL_DOCUMENT_AGGREGATE = {
  root: 'document' as const,
  references: ['version'] as const,
  currentRole: 'current_version_id' as const,
  maxCurrent: 1 as const,
  softDeleteDefault: true as const,
} as const
