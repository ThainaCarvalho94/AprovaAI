/**
 * consumer_integration/internal — adapters thin de integração.
 *
 * PR-CI-02: adapter Knowledge Services (única porta `@/knowledge_layer`).
 * Sem SQL. Sem Search/Intelligence/Foundation diretos. Sem Learning Engine.
 * Applications NÃO importam este diretório.
 */

export {
  createKnowledgeServicesAdapter,
} from './knowledge-services.adapter'
export type { KnowledgeServicesAdapterDeps } from './knowledge-services.adapter'

export const CI_INTERNAL = {
  area: 'internal',
  phase: 'PR-CI-11' as const,
  status: 'consumer-integration-complete' as const,
  wired: false as const,
  reserved: false as const,
  learningEngine: false as const,
  knowledgeServices: true as const,
  search: false as const,
  intelligence: false as const,
  foundation: false as const,
} as const
