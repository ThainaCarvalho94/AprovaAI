/**
 * knowledge_layer/search/ports/search.port — contrato Search (Locate).
 *
 * Capability KL-05.1. Sem SQL, sem repositories, sem embeddings físicos.
 */

import type { KlDiscoveryNeed, KlSearchResultView } from './public-types'

export type SearchServicePort = {
  /**
   * Localiza conhecimento publicado no Scope (capability pública Search).
   * Wiring estrutural via Retrieval.locate + resolveCanonicalRefs (PR-SR-07).
   */
  locate(need: KlDiscoveryNeed): Promise<KlSearchResultView>
}
