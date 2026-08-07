/**
 * knowledge_layer/product_publication/internal/knowledge-acquisition.adapter
 *
 * Thin adapter: Knowledge Services · acquisition (PR-PUB-04).
 * Expõe apenas createJob + registerSource.
 * Sem bypass para Acquisition Runtime interno.
 * Sem validate / normalize / extract / preparePublication.
 */

import {
  createKnowledgeServices,
  type KnowledgeServices,
} from '@/knowledge_layer'

import type { KnowledgeAcquisitionPort } from '../ports/knowledge-acquisition.port'

export type KnowledgeAcquisitionAdapterDeps = {
  /** Opcional — permite injeção em testes; default = createKnowledgeServices(). */
  knowledgeServices?: KnowledgeServices
}

/**
 * Adapter thin: resolve KS.acquisition com superfície mínima de aquisição.
 */
export function createKnowledgeAcquisitionAdapter(
  deps: KnowledgeAcquisitionAdapterDeps = {},
): KnowledgeAcquisitionPort {
  const ks = deps.knowledgeServices ?? createKnowledgeServices()
  return {
    createJob: (request) => ks.acquisition.createJob(request),
    registerSource: (input) => ks.acquisition.registerSource(input),
  }
}
