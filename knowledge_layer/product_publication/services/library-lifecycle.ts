/**
 * knowledge_layer/product_publication/services/library-lifecycle
 *
 * Máquina de estados organizacional da Biblioteca (PR-PUB-03).
 * draft ↔ archived (organização). Sem upload / processamento / publicação.
 * Histórico append-only no serviço.
 */

import type { ProductPublicationState } from '../ports/public-types'

/** Transições organizacionais permitidas no Library Conceptual Runtime. */
export const LIBRARY_ITEM_TRANSITIONS: Readonly<
  Partial<Record<ProductPublicationState, readonly ProductPublicationState[]>>
> = {
  draft: ['archived'],
  archived: ['draft'],
} as const

export function canArchiveLibraryItem(state: ProductPublicationState): boolean {
  return state === 'draft'
}

export function canRestoreLibraryItem(state: ProductPublicationState): boolean {
  return state === 'archived'
}

export function canMoveLibraryItem(state: ProductPublicationState): boolean {
  return state === 'draft'
}
