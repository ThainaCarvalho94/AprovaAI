/**
 * knowledge_layer/acquisition/ports/publication-eligibility.port
 *
 * Elegibilidade estrutural pré-Publication (PR-KA-06).
 * Responde apenas: "este conjunto de artefatos pode ser publicado?"
 * Nunca autoriza disponibilidade. Sem Foundation Aggregates. Sem Search.
 */

import type {
  ExtractedChunk,
  ExtractedDocument,
  ExtractedVersion,
  PublicationEligibilityView,
  PublicationPreparationIssue,
} from './public-types'

/** Entrada estrutural para avaliação de elegibilidade. */
export type PublicationEligibilityInput = {
  source_id: string
  source_confirmed: boolean
  document: ExtractedDocument | null
  version: ExtractedVersion | null
  chunks: readonly ExtractedChunk[]
  chain_intact: boolean
  chain_issues: readonly PublicationPreparationIssue[]
}

export type PublicationEligibilityPort = {
  /**
   * Avalia elegibilidade estrutural.
   * Determinística — sem interpretação, sem providers externos.
   */
  evaluate(input: PublicationEligibilityInput): PublicationEligibilityView
}
