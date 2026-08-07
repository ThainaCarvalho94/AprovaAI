/**
 * knowledge_layer/acquisition/internal/structural-publication-eligibility
 *
 * Política estrutural padrão (PR-KA-06).
 * Elegibilidade determinística — nunca interpreta conteúdo.
 * Sem Publication Runtime, sem Search, sem Intelligence, sem providers.
 */

import type {
  PublicationEligibilityInput,
  PublicationEligibilityPort,
} from '../ports/publication-eligibility.port'
import type { PublicationEligibilityView } from '../ports/public-types'

function isStructuralPublicationState(
  state: string | null | undefined,
): boolean {
  return state === 'draft' || state === 'processing'
}

export function createStructuralPublicationEligibility(): PublicationEligibilityPort {
  return {
    evaluate(input: PublicationEligibilityInput): PublicationEligibilityView {
      const reasons: string[] = []

      const source_confirmed = input.source_confirmed
      if (!source_confirmed) {
        reasons.push('Source não confirmada')
      }

      const document = input.document
      const document_confirmed =
        document != null &&
        document.source_id === input.source_id &&
        isStructuralPublicationState(document.publication_state)
      if (document == null) {
        reasons.push('Document ausente')
      } else if (document.source_id !== input.source_id) {
        reasons.push('Document não vinculado à Source')
      } else if (!isStructuralPublicationState(document.publication_state)) {
        reasons.push('Document fora de estado estrutural draft/processing')
      }

      const version = input.version
      const version_confirmed =
        version != null &&
        document != null &&
        version.document_id === document.document_id &&
        isStructuralPublicationState(version.publication_state)
      if (version == null) {
        reasons.push('Version ausente')
      } else if (
        document != null &&
        version.document_id !== document.document_id
      ) {
        reasons.push('Version não vinculada ao Document')
      } else if (!isStructuralPublicationState(version.publication_state)) {
        reasons.push('Version fora de estado estrutural draft/processing')
      }

      const chunks = input.chunks
      const chunks_confirmed =
        chunks.length > 0 &&
        version != null &&
        chunks.every(
          (c) =>
            c.version_id === version.version_id &&
            c.document_id === version.document_id,
        )
      if (chunks.length === 0) {
        reasons.push('Chunk(s) ausentes')
      } else if (!chunks_confirmed) {
        reasons.push('Chunk(s) não vinculados à Version/Document')
      }

      const chain_intact = input.chain_intact && input.chain_issues.length === 0
      if (!chain_intact) {
        reasons.push('Cadeia canônica não íntegra')
      }

      const eligible =
        source_confirmed &&
        document_confirmed &&
        version_confirmed &&
        chunks_confirmed &&
        chain_intact

      return {
        eligible,
        source_confirmed,
        document_confirmed,
        version_confirmed,
        chunks_confirmed,
        chain_intact,
        reasons,
      }
    },
  }
}
