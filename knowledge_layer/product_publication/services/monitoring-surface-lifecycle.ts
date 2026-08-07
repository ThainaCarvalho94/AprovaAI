/**
 * knowledge_layer/product_publication/services/monitoring-surface-lifecycle
 *
 * Lifecycle da Monitoring Surface (PR-PUB-08).
 *
 * resolveMonitoring()
 *   ↓
 * resolveJob()
 *   ↓
 * resolvePublication()
 *   ↓
 * buildMonitoringView()
 *   ↓
 * MonitoringSurfaceView
 *
 * Somente leitura. Nunca altera estados. Nunca publica. Nunca processa.
 */

/** Marker de superfície de monitoramento (somente consulta). */
export const MONITORING_SURFACE_STATUS = 'monitoring_surface' as const

/** Estágios terminais de projeção — Job não é "ativo". */
export const MONITORING_SURFACE_TERMINAL_STAGES = [
  'completed',
  'failed',
] as const

export function isActivePipelineStage(stage: string | null): boolean {
  if (!stage) return false
  return (
    stage !== 'completed' &&
    stage !== 'failed'
  )
}

export function isFailedPipelineStage(stage: string | null): boolean {
  return stage === 'failed'
}
