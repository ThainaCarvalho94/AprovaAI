/**
 * knowledge_layer/product_publication/ports/monitoring-surface.port
 *
 * Contrato Monitoring Surface de produto (PR-PUB-08).
 * Superfície pública de consulta do estado de Jobs e Publicações.
 * Exclusivamente leitura — nunca altera estados, nunca publica, nunca processa.
 */

import type {
  MonitoringJobView,
  MonitoringPublicationView,
  MonitoringSurfaceView,
  ProductPublicationScope,
} from './public-types'

/**
 * MonitoringSurfacePort — API pública de consulta operacional de produto.
 * Reutiliza Monitoring Runtime + Publication Runtime; observa KS.acquisition.resolveJob.
 */
export type MonitoringSurfacePort = {
  /**
   * Orquestra a consulta completa do escopo:
   * resolveMonitoring → resolveJob / resolvePublication → buildMonitoringView.
   */
  resolveMonitoring(
    scope: ProductPublicationScope,
  ): Promise<MonitoringSurfaceView>

  /** Resolve estado observado de um Job (projeção + KS.resolveJob). */
  resolveJob(jobRef: string): Promise<MonitoringJobView>

  /** Resolve estado observado de uma publicação de produto. */
  resolvePublication(
    publicationRef: string,
  ): Promise<MonitoringPublicationView>

  /** Lista Jobs ativos (não failed / não completed) no escopo. */
  listActiveJobs(
    scope: ProductPublicationScope,
  ): Promise<readonly MonitoringJobView[]>

  /** Lista itens publicados (status published) no escopo. */
  listPublishedItems(
    scope: ProductPublicationScope,
  ): Promise<readonly MonitoringPublicationView[]>

  /** Agrega Jobs + Publicações em MonitoringSurfaceView. */
  buildMonitoringView(
    scope: ProductPublicationScope,
  ): Promise<MonitoringSurfaceView>
}

/** Alias explícito do contrato de serviço. */
export type MonitoringSurfaceServicePort = MonitoringSurfacePort
