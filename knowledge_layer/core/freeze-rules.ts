/**
 * knowledge_layer/core/freeze-rules — máquina de estados Publication / Freeze (PR-KL-03).
 *
 * Modelo aprovado (KL-02A.2 §3.2):
 *   draft → processing → ready → (superseded | deprecated)
 *
 * "Frozen" não é publication_state separado: é o efeito do Freeze em `ready`
 * (conteúdo e Chunks imutáveis). ready nunca volta para draft/processing.
 */

import type {
  KlPublicationStateDocument,
  KlPublicationStateVersion,
} from '../types/persistence'
import {
  KlInvariantError,
  isVersionFrozen,
  isVersionReady,
} from './invariants'

/** Transições legais de Publication State da Version. */
export const KL_VERSION_STATE_TRANSITIONS: Readonly<
  Record<KlPublicationStateVersion, readonly KlPublicationStateVersion[]>
> = {
  draft: ['processing'],
  processing: ['ready'],
  ready: ['superseded', 'deprecated'],
  superseded: ['deprecated'],
  deprecated: [],
} as const

/** Transições legais de Publication State do Document. */
export const KL_DOCUMENT_STATE_TRANSITIONS: Readonly<
  Record<KlPublicationStateDocument, readonly KlPublicationStateDocument[]>
> = {
  draft: ['processing'],
  processing: ['ready'],
  ready: ['deprecated'],
  deprecated: ['deleted'],
  deleted: [],
} as const

export function canTransitionVersion(
  from: KlPublicationStateVersion,
  to: KlPublicationStateVersion,
): boolean {
  return KL_VERSION_STATE_TRANSITIONS[from].includes(to)
}

export function canTransitionDocument(
  from: KlPublicationStateDocument,
  to: KlPublicationStateDocument,
): boolean {
  return KL_DOCUMENT_STATE_TRANSITIONS[from].includes(to)
}

/**
 * Freeze canônico: processing → ready.
 * Após Freeze, a Version está frozen (conteúdo imutável).
 */
export function assertCanFreeze(from: KlPublicationStateVersion): void {
  if (from !== 'processing') {
    throw new KlInvariantError(
      'VERSION_TRANSITION_FORBIDDEN',
      `Freeze exige publication_state = processing; recebido: ${from}`,
    )
  }
}

export function assertVersionTransition(
  from: KlPublicationStateVersion,
  to: KlPublicationStateVersion,
): void {
  if (!canTransitionVersion(from, to)) {
    throw new KlInvariantError(
      'VERSION_TRANSITION_FORBIDDEN',
      `Transição de Version proibida: ${from} → ${to}`,
    )
  }
  if (isVersionReady(from) && (to === 'draft' || to === 'processing')) {
    throw new KlInvariantError(
      'VERSION_TRANSITION_FORBIDDEN',
      'Version ready nunca volta para draft/processing',
    )
  }
  if (isVersionFrozen(from) && (to === 'draft' || to === 'processing')) {
    throw new KlInvariantError(
      'VERSION_TRANSITION_FORBIDDEN',
      'Version frozen nunca reabre preparação',
    )
  }
}

export function assertDocumentTransition(
  from: KlPublicationStateDocument,
  to: KlPublicationStateDocument,
): void {
  if (!canTransitionDocument(from, to)) {
    throw new KlInvariantError(
      'DOCUMENT_TRANSITION_FORBIDDEN',
      `Transição de Document proibida: ${from} → ${to}`,
    )
  }
}

/** Campos de conteúdo/estrutura que nunca mutam após Freeze. */
export const KL_VERSION_IMMUTABLE_FIELDS = [
  'document_id',
  'version_number',
  'content_hash',
] as const

export type KlVersionImmutableField =
  (typeof KL_VERSION_IMMUTABLE_FIELDS)[number]
