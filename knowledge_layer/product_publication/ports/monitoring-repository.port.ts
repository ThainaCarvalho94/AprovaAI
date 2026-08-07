/**
 * knowledge_layer/product_publication/ports/monitoring-repository.port
 *
 * Port de repositório conceitual das projeções (PR-PUB-08).
 * Combina leitura + escrita estrutural. Implementação in-memory apenas.
 * Sem SQL, sem Storage, sem providers externos.
 */

import type { MonitoringReadPort } from './monitoring-read.port'
import type { MonitoringWritePort } from './monitoring-write.port'

export type { MonitoringReadPort } from './monitoring-read.port'
export type { MonitoringWritePort } from './monitoring-write.port'
export type {
  PipelineHistoryRecord,
  PipelineProjectionRecord,
} from './monitoring-records'

/** Repositório conceitual = Read + Write (in-memory). */
export type MonitoringRepositoryPort = MonitoringReadPort & MonitoringWritePort
