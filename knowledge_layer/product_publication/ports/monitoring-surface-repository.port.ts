/**
 * knowledge_layer/product_publication/ports/monitoring-surface-repository.port
 *
 * Port de repositório conceitual da Monitoring Surface (PR-PUB-08).
 * Somente leitura — sem WritePort, sem SQL, sem Storage.
 * Implementação: facade sobre MonitoringReadPort + PublicationReadPort.
 */

import type { MonitoringSurfaceReadPort } from './monitoring-surface-read.port'

export type { MonitoringSurfaceReadPort } from './monitoring-surface-read.port'
export type {
  MonitoringJobRecord,
  MonitoringPublicationRecord,
} from './monitoring-surface-records'

/** Repositório conceitual = Read only (sem mutação de estado). */
export type MonitoringSurfaceRepositoryPort = MonitoringSurfaceReadPort
