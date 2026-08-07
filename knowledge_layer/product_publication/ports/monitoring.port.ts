/**
 * knowledge_layer/product_publication/ports/monitoring.port
 *
 * Contrato Monitoring de produto (PR-PUB-08).
 * Projeta pipeline visual — nunca executa etapas Acquisition.
 * Observa — não é dono de verdade de Job (PUB-10 / AP-PUB-14).
 */

import type {
  JobProjection,
  MonitoringNeed,
  MonitoringView,
  PipelineProgress,
  PipelineProjection,
  ProductPublicationScope,
} from './public-types'

export type MonitoringServicePort = {
  /** Cria projeção visual para um Job Acquisition. */
  createProjection(need: MonitoringNeed): Promise<PipelineProjection>

  /** Atualiza projeção consultando KS.acquisition.resolveJob. */
  updateProjection(projectionId: string): Promise<PipelineProjection>

  /** Resolve projeção atual (sem consultar Acquisition). */
  resolveProjection(projectionId: string): Promise<PipelineProjection>

  /** Lista projeções do escopo. */
  listProjections(
    scope: ProductPublicationScope,
  ): Promise<readonly PipelineProjection[]>

  /** Resolve pipeline visual completo (projeção + estágio). */
  resolvePipeline(projectionId: string): Promise<PipelineProjection>

  /** Progresso visual do pipeline. */
  getProgress(projectionId: string): Promise<PipelineProgress>

  /** Visão agregada de monitoramento (projeções; sem verdade de Job). */
  getMonitoring(scope: ProductPublicationScope): Promise<MonitoringView>

  /** Projeção compacta do Job. */
  resolveJobProjection(projectionId: string): Promise<JobProjection>
}
