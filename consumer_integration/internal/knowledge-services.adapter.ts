/**
 * consumer_integration/internal/knowledge-services.adapter — thin adapter KS.
 *
 * PR-CI-02: obtém a fachada pública Knowledge Services.
 * Sem algoritmos. Sem lógica pedagógica. Sem bypass para Search/Intelligence/Foundation.
 */

import {
  createKnowledgeServices,
  type KnowledgeServices,
} from '@/knowledge_layer'

import type { KnowledgeServicesPort } from '../ports/knowledge-services.port'

export type KnowledgeServicesAdapterDeps = {
  /** Opcional — permite injeção em testes; default = createKnowledgeServices(). */
  knowledgeServices?: KnowledgeServices
}

/**
 * Adapter thin: resolve a única porta pública do Knowledge Layer.
 */
export function createKnowledgeServicesAdapter(
  deps: KnowledgeServicesAdapterDeps = {},
): KnowledgeServicesPort {
  return deps.knowledgeServices ?? createKnowledgeServices()
}
