/**
 * knowledge_layer/services/retrieval.service — RetrievalService público (PR-SR-07).
 *
 * Thin adapter: expõe apenas retrieve(). Passos internos do Retrieval Engine
 * (locate/resolveCanonicalRefs/buildRetrievalSet) permanecem encapsulados.
 */

import type { RetrievalServicePort } from '../ports/retrieval.port'
import type { KlRetrievalIntent, KlRetrievalSetView } from '../ports/public-types'
import type { RetrievalServicePort as RuntimeRetrievalPort } from '../search/ports/retrieval.port'

export type RetrievalServiceDeps = {
  runtime: RuntimeRetrievalPort
}

export function createRetrievalService(
  deps: RetrievalServiceDeps,
): RetrievalServicePort {
  return {
    retrieve(intent: KlRetrievalIntent): Promise<KlRetrievalSetView> {
      return deps.runtime.select(intent)
    },
  }
}
