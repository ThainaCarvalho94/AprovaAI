/**
 * consumer_integration/ports/dashboard-consumer.port — contrato Dashboard.
 *
 * PR-CI-01: contrato público tipado.
 * PR-CI-04: fulfill() funcional via Knowledge Services (DashboardConsumer).
 */

import type {
  DashboardConsumerNeed,
  DashboardConsumerView,
} from './public-types'

/** Porta pública do consumidor Dashboard. */
export type DashboardConsumerPort = {
  /**
   * Solicita visão agregada do Dashboard (capacidades de consumo).
   * PR-CI-04: produz DashboardConsumerView via Knowledge Services.
   */
  fulfill(need: DashboardConsumerNeed): Promise<DashboardConsumerView>
}
