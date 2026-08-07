/**
 * knowledge_layer/ports/publication.port — contrato público PublicationService.
 */

import type {
  KlDocumentPublicationState,
  KlPublicationEligibilityInput,
  KlPublicationEligibilityView,
  KlVersionPublicationState,
} from './public-types'

export type PublicationServicePort = {
  /**
   * Avalia elegibilidade (orquestra Domain PR-KL-05).
   * NÃO publica. NÃO altera publication_state / current_version.
   */
  evaluateEligibility(
    input: KlPublicationEligibilityInput,
  ): KlPublicationEligibilityView

  /** Expõe estado de publicação já conhecido (sem I/O). */
  getPublicationState(input: {
    document_state: KlDocumentPublicationState
    version_state: KlVersionPublicationState
  }): {
    document_state: KlDocumentPublicationState
    version_state: KlVersionPublicationState
  }

  /**
   * Valida decisão já avaliada — falha se inelegível.
   * Não implementa regra nova; consome o resultado de evaluateEligibility.
   */
  assertEligible(decision: KlPublicationEligibilityView): void
}
