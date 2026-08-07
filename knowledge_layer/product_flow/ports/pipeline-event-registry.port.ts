/**
 * PipelineEventRegistryPort — registro canônico de eventos de composição (PR-USER-04).
 *
 * Catálogo tipado apenas. Sem Event Bus. Sem infraestrutura.
 */

import type {
  PipelineConsumerView,
  PipelineEventId,
  PipelineEventView,
  PipelinePublisherView,
} from './public-types'

/**
 * Porta de registro/leitura dos contratos de evento.
 * Resolve publisher/consumers conceituais — sem subscribe.
 */
export type PipelineEventRegistryPort = {
  /** Lista todos os eventos canônicos na ordem USER-01 §6 (shortlist Sprint 3). */
  listEvents(): Promise<PipelineEventView[]>

  /** Resolve a view tipada de um evento. */
  resolveEvent(event: PipelineEventId): Promise<PipelineEventView>

  /** Resolve o publisher conceitual do evento. */
  resolvePublisher(event: PipelineEventId): Promise<PipelinePublisherView>

  /** Resolve os consumers conceituais do evento. */
  resolveConsumers(event: PipelineEventId): Promise<PipelineConsumerView[]>
}
