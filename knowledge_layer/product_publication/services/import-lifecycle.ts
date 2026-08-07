/**
 * knowledge_layer/product_publication/services/import-lifecycle
 *
 * Máquina de estados do Import Orchestration Runtime (PR-PUB-04).
 * created → queued → waiting_acquisition (terminal desta PR).
 * Sem upload / processamento / publicação.
 */

import type { ImportState } from '../ports/public-types'

/** Transições de orquestração permitidas no Import Runtime. */
export const IMPORT_STATE_TRANSITIONS: Readonly<
  Partial<Record<ImportState, readonly ImportState[]>>
> = {
  created: ['queued', 'failed', 'cancelled'],
  queued: ['waiting_acquisition', 'failed', 'cancelled'],
  waiting_acquisition: ['failed', 'cancelled'],
  failed: [],
  cancelled: [],
} as const

export function canRegisterImport(state: ImportState, sourceRef: string | null): boolean {
  return state === 'created' && sourceRef == null
}

export function canQueueImport(state: ImportState, sourceRef: string | null): boolean {
  return state === 'created' && sourceRef != null
}

export function canDispatchImport(state: ImportState): boolean {
  return state === 'queued'
}

export function canTransitionImport(
  from: ImportState,
  to: ImportState,
): boolean {
  const allowed = IMPORT_STATE_TRANSITIONS[from] ?? []
  return allowed.includes(to)
}
