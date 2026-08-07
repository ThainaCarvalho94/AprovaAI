/**
 * knowledge_layer/search/services/search.service — SearchService (Locate).
 *
 * PR-SR-07: wiring estrutural sobre o Locate operacional do Retrieval Engine.
 * Sem ranking novo, sem SQL, sem IA — apenas composição de ports existentes.
 */

import type { RetrievalServicePort } from '../ports/retrieval.port'
import type { SearchServicePort } from '../ports/search.port'
import type { KlDiscoveryNeed, KlSearchResultView } from '../ports/public-types'

export type SearchServiceDeps = {
  /** Locate operacional + resolução canônica (PR-SR-05). */
  retrieval: Pick<RetrievalServicePort, 'locate' | 'resolveCanonicalRefs'>
}

export function createSearchService(deps: SearchServiceDeps): SearchServicePort {
  return {
    async locate(need: KlDiscoveryNeed): Promise<KlSearchResultView> {
      const candidates = await deps.retrieval.locate({
        need: need.query,
        scope: need.scope,
      })
      const selected = await deps.retrieval.resolveCanonicalRefs(candidates)
      return {
        hits: selected.map((hit) => ({ ...hit.ref })),
        scope: {
          workspace_id: need.scope.workspace_id,
          scope: need.scope.scope ?? null,
        },
        empty: selected.length === 0,
      }
    },
  }
}
