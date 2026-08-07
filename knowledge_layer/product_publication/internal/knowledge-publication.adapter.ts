/**
 * knowledge_layer/product_publication/internal/knowledge-publication.adapter
 *
 * Thin adapter: Knowledge Services · acquisition (PR-PUB-08).
 * Expõe apenas resolveJob — observa prontidão (ready_for_publication).
 * Sem bypass para Acquisition Runtime interno.
 * Sem validate / normalize / extract / preparePublication / createJob.
 * preparePublication permanece upstream no Acquisition; Publication só observa.
 */

import {
  createKnowledgeServices,
  type KnowledgeServices,
} from '@/knowledge_layer'

import type { KnowledgePublicationPort } from '../ports/knowledge-publication.port'

export type KnowledgePublicationAdapterDeps = {
  /** Opcional — permite injeção em testes; default = createKnowledgeServices(). */
  knowledgeServices?: KnowledgeServices
}

/**
 * Adapter thin: resolve KS.acquisition com superfície mínima de observação.
 */
export function createKnowledgePublicationAdapter(
  deps: KnowledgePublicationAdapterDeps = {},
): KnowledgePublicationPort {
  const ks = deps.knowledgeServices ?? createKnowledgeServices()
  return {
    resolveJob: (jobId) => ks.acquisition.resolveJob(jobId),
  }
}
