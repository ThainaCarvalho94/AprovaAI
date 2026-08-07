/**
 * knowledge_layer/product_publication/services/publication-lifecycle
 *
 * Regras de transição da publicação de produto (PR-PUB-08).
 * Publica somente quando Acquisition indica ready_for_publication.
 * Nunca executa Acquisition / Validation / Extraction / Processing.
 */

import type { PublicationStatus } from '../ports/public-types'

/** Estados terminais da publicação de produto. */
export const PUBLICATION_TERMINAL_STATUSES: readonly PublicationStatus[] = [
  'published',
  'failed',
] as const

/** Estado Acquisition que autoriza publish(). */
export const READY_FOR_PUBLICATION = 'ready_for_publication' as const

/**
 * Verifica se o estado Acquisition autoriza a decisão de publicação.
 */
export function canPublishFromAcquisitionState(
  acquisitionState: string | null | undefined,
): boolean {
  return acquisitionState === READY_FOR_PUBLICATION
}

/**
 * Transições válidas do status de publicação de produto.
 * ready_for_publication → published | failed
 * published / failed são terminais.
 */
export const PUBLICATION_STATUS_TRANSITIONS: Readonly<
  Record<PublicationStatus, readonly PublicationStatus[]>
> = {
  ready_for_publication: ['published', 'failed'],
  published: [],
  failed: [],
}

export function canTransitionPublication(
  from: PublicationStatus,
  to: PublicationStatus,
): boolean {
  return PUBLICATION_STATUS_TRANSITIONS[from].includes(to)
}

export function isTerminalPublicationStatus(
  status: PublicationStatus,
): boolean {
  return PUBLICATION_TERMINAL_STATUSES.includes(status)
}
