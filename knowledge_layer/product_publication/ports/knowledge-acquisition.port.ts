/**
 * knowledge_layer/product_publication/ports/knowledge-acquisition.port
 *
 * Port de consumo exclusivo de Knowledge Services · acquisition (PR-PUB-04).
 * Expõe apenas createJob + registerSource.
 * Sem validate / normalize / extract / preparePublication.
 * Sem acesso ao Acquisition Runtime interno.
 */

import type { AcquisitionServicePort } from '@/knowledge_layer'

/**
 * Superfície mínima KS.acquisition consumida pelo Import Runtime.
 * Product Publication orquestra; Acquisition executa o pipeline.
 */
export type KnowledgeAcquisitionPort = Pick<
  AcquisitionServicePort,
  'createJob' | 'registerSource'
>
