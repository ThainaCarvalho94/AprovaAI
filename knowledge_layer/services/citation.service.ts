/**
 * knowledge_layer/services/citation.service — CitationService (PR-KL-06).
 *
 * Resolução / navegação públicas. Asset Internal Only preservado.
 */

import { assertAssetNotOnSurface } from '../core'
import type { CitationServicePort } from '../ports/citation.port'
import type { KlCitationRef, KlCitationView, KlVersionRef } from '../ports/public-types'
import { KlServiceError, notWired } from './errors'

export function createCitationService(): CitationServicePort {
  return {
    async resolve(_citationId: string): Promise<KlCitationView | null> {
      return notWired('CitationService.resolve')
    },

    toVersionRef(citation: KlCitationRef): KlVersionRef {
      if (!citation.version_id || !citation.document_id) {
        throw new KlServiceError(
          'INVALID_CITATION',
          'Citation deve apontar Version concreta (nunca Asset nem “current” abstrato).',
        )
      }
      return {
        version_id: citation.version_id,
        document_id: citation.document_id,
      }
    },

    assertNeverAsset(context = 'CitationService'): never {
      return assertAssetNotOnSurface(context)
    },
  }
}
