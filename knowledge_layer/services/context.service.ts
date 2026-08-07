/**
 * knowledge_layer/services/context.service — ContextService público (PR-SR-07).
 *
 * Thin adapter: expõe apenas assembleContext(). normalize/group/order/build
 * permanecem internos ao Search Runtime.
 */

import type { ContextServicePort } from '../ports/context.port'
import type {
  KlAssembledContextView,
  KlAssemblyNeed,
} from '../ports/public-types'
import type { ContextAssemblyServicePort } from '../search/ports/assembly.port'

export type ContextServiceDeps = {
  runtime: ContextAssemblyServicePort
}

export function createContextService(
  deps: ContextServiceDeps,
): ContextServicePort {
  return {
    assembleContext(need: KlAssemblyNeed): Promise<KlAssembledContextView> {
      return deps.runtime.assemble(need)
    },
  }
}
