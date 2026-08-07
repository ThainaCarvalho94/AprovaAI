/**
 * knowledge_layer/ports/search.port — contrato público Search (Locate).
 *
 * PR-SR-07 — superfície thin. Implementação permanece no Search Runtime.
 */

import type { KlDiscoveryNeed, KlSearchResultView } from './public-types'

export type SearchServicePort = {
  /** Localiza conhecimento publicado no Scope → Search Result DTO. */
  search(need: KlDiscoveryNeed): Promise<KlSearchResultView>
}
