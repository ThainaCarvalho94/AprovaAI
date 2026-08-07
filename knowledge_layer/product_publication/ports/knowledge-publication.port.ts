/**
 * knowledge_layer/product_publication/ports/knowledge-publication.port
 *
 * Port de leitura exclusiva de Knowledge Services · acquisition (PR-PUB-08).
 * Expõe resolveJob — observa se o Job está ready_for_publication.
 * preparePublication permanece no Acquisition Runtime (upstream); este port
 * nunca o executa. Sem validate / normalize / extract / createJob.
 * Sem acesso ao Acquisition Runtime interno.
 */

import type { AcquisitionServicePort } from '@/knowledge_layer'

/**
 * Superfície mínima KS.acquisition para decisão de publicação de produto.
 * Publication observa prontidão; Acquisition permanece dona da verdade do Job.
 */
export type KnowledgePublicationPort = Pick<
  AcquisitionServicePort,
  'resolveJob'
>
