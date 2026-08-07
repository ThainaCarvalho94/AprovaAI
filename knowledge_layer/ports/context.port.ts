/**
 * knowledge_layer/ports/context.port — contrato público Context Assembly (Organize).
 *
 * PR-SR-07 — superfície thin. Organização permanece no Search Runtime.
 */

import type { KlAssembledContextView, KlAssemblyNeed } from './public-types'

export type ContextServicePort = {
  /** Organiza um Retrieval Set em contexto de consumo → Assembled Context DTO. */
  assembleContext(need: KlAssemblyNeed): Promise<KlAssembledContextView>
}
