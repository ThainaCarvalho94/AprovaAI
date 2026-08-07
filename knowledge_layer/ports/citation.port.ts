/**
 * knowledge_layer/ports/citation.port — contrato público CitationService.
 *
 * Citation sempre → Version concreta. Nunca Asset. Nunca “current” abstrato.
 */

import type { KlCitationRef, KlCitationView, KlVersionRef } from './public-types'

export type CitationServicePort = {
  /** Resolve citação por identidade. Persistência: wiring futuro. */
  resolve(citationId: string): Promise<KlCitationView | null>

  /**
   * Navegação pública: Citation → Version concreta.
   * Rejeita referências sem version_id.
   */
  toVersionRef(citation: KlCitationRef): KlVersionRef

  /**
   * Invariante de superfície: Asset nunca é Citation target.
   * Delega Domain (Asset Internal Only).
   */
  assertNeverAsset(context?: string): never
}
