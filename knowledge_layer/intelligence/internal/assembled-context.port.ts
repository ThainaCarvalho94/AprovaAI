/**
 * knowledge_layer/intelligence/internal/assembled-context.port
 *
 * AssembledContextPort — única via de obtenção de Assembled Context (PR-INT-04).
 * Sem Locate / Select / Embedding / Search Index / kl_search / kl_core.
 *
 * Satisfação real pelo Search Runtime ocorre na composição (KS / PR-INT-09).
 * Este módulo só define o contrato + adapter in-memory para testes.
 */

import type { KlAssembledContextView } from '../ports/assembled-context.types'
import type { KlIntelligenceScope } from '../ports/public-types'

/** Need mínimo para ensure — nunca Discovery/Retrieval intents. */
export type AssembledContextEnsureNeed = {
  intent: string
  /** Se presente, o port devolve o contexto injetado (KS pré-monta). */
  assembled_context?: KlAssembledContextView
}

/**
 * Port interno: Intelligence → produto de Context Assembly.
 * API sem Locate/Select. Sem leitura de kl_search.
 */
export type AssembledContextPort = {
  ensure(
    need: AssembledContextEnsureNeed,
    scope: KlIntelligenceScope,
  ): Promise<KlAssembledContextView>
}

export type InMemoryAssembledContextResolver = (
  need: AssembledContextEnsureNeed,
  scope: KlIntelligenceScope,
) => KlAssembledContextView | Promise<KlAssembledContextView>

/** Contexto vazio determinístico no Scope solicitado. */
export function createEmptyAssembledContext(
  scope: KlIntelligenceScope,
): KlAssembledContextView {
  return {
    items: [],
    references: [],
    documents: [],
    versions: [],
    chunks: [],
    citations: [],
    scope: {
      workspace_id: scope.workspace_id,
      scope: scope.scope,
    },
    consumer_profile: null,
    empty: true,
    metadata: Object.freeze({ source: 'in-memory-assembled-context-port' }),
  }
}

/**
 * Adapter in-memory — testes / skeleton sem Search Runtime.
 * Preferência: need.assembled_context → resolver → empty.
 */
export function createInMemoryAssembledContextPort(
  resolver?: InMemoryAssembledContextResolver | KlAssembledContextView,
): AssembledContextPort {
  return {
    async ensure(need, scope) {
      if (need.assembled_context) {
        return need.assembled_context
      }
      if (typeof resolver === 'function') {
        return resolver(need, scope)
      }
      if (resolver) {
        return resolver
      }
      return createEmptyAssembledContext(scope)
    },
  }
}
