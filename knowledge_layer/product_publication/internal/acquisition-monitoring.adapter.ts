/**
 * knowledge_layer/product_publication/internal/acquisition-monitoring.adapter
 *
 * Thin adapter: Knowledge Services · acquisition (PR-PUB-08).
 * Expõe apenas resolveJob — leitura exclusiva do estado do Job.
 * Sem bypass para Acquisition Runtime interno.
 * Sem validate / normalize / extract / preparePublication / createJob.
 */

import {
  createKnowledgeServices,
  type KnowledgeServices,
} from '@/knowledge_layer'

import type { AcquisitionMonitoringPort } from '../ports/acquisition-monitoring.port'

export type AcquisitionMonitoringAdapterDeps = {
  /** Opcional — permite injeção em testes; default = createKnowledgeServices(). */
  knowledgeServices?: KnowledgeServices
}

/**
 * Adapter thin: resolve KS.acquisition com superfície mínima de observação.
 */
export function createAcquisitionMonitoringAdapter(
  deps: AcquisitionMonitoringAdapterDeps = {},
): AcquisitionMonitoringPort {
  const ks = deps.knowledgeServices ?? createKnowledgeServices()
  return {
    resolveJob: (jobId) => ks.acquisition.resolveJob(jobId),
  }
}
