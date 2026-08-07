/**
 * knowledge_layer/ports/retrieval.port — contrato público Retrieval (Select).
 *
 * PR-SR-07 — superfície thin. Pipeline interno permanece no Search Runtime.
 */

import type { KlRetrievalIntent, KlRetrievalSetView } from './public-types'

export type RetrievalServicePort = {
  /** Seleciona o subconjunto adequado ao consumo → Retrieval Set DTO. */
  retrieve(intent: KlRetrievalIntent): Promise<KlRetrievalSetView>
}
