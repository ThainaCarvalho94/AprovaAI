/**
 * knowledge_layer/services/search.service — SearchService público (PR-SR-07).
 *
 * Thin adapter: orquestra Search Runtime. Sem regras de domínio.
 * Embedding / Index / repositórios nunca aparecem nesta superfície.
 */

import type { SearchServicePort } from '../ports/search.port'
import type { KlDiscoveryNeed, KlSearchResultView } from '../ports/public-types'
import type { SearchServicePort as RuntimeSearchPort } from '../search/ports/search.port'

export type SearchServiceDeps = {
  runtime: RuntimeSearchPort
}

export function createSearchService(deps: SearchServiceDeps): SearchServicePort {
  return {
    search(need: KlDiscoveryNeed): Promise<KlSearchResultView> {
      return deps.runtime.locate(need)
    },
  }
}
