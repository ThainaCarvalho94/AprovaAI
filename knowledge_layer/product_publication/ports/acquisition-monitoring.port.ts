/**
 * knowledge_layer/product_publication/ports/acquisition-monitoring.port
 *
 * Port de leitura exclusiva de Knowledge Services · acquisition (PR-PUB-08).
 * Expõe apenas resolveJob — consulta estado do Job.
 * Sem createJob / validate / normalize / extract / preparePublication.
 * Sem acesso ao Acquisition Runtime interno.
 */

import type { AcquisitionServicePort } from '@/knowledge_layer'

/**
 * Superfície mínima KS.acquisition para projeção visual do pipeline.
 * Monitoring observa; Acquisition permanece dona da verdade do Job.
 */
export type AcquisitionMonitoringPort = Pick<
  AcquisitionServicePort,
  'resolveJob'
>
