/**
 * PipelineEventPort — contratos tipados de eventos do Real User Pipeline (PR-USER-04).
 *
 * Somente contratos. Sem emit/publish/subscribe. Sem Event Bus / filas / workers.
 */

import type { PipelineEventRegistryPort } from './pipeline-event-registry.port'
import type {
  PipelineEventContract,
  PipelineEventId,
} from './public-types'

/**
 * Porta completa de contratos de eventos arquiteturais (USER-01 §6).
 * Nenhuma lógica de processamento; nenhuma infraestrutura.
 */
export type PipelineEventPort = PipelineEventRegistryPort & {
  /** Constrói o contrato tipado completo do evento (sem payload de bus). */
  buildEventContract(event: PipelineEventId): Promise<PipelineEventContract>
}
