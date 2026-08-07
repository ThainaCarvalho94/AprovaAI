/**
 * PipelineEventContractService — contratos tipados de eventos (PR-USER-04).
 *
 * Catálogo / resolução estrutural apenas.
 * Sem emit · publish · subscribe · Event Bus · filas · workers · processamento.
 */

import type { PipelineEventPort } from '../ports/pipeline-event.port'
import type {
  PipelineEventContract,
  PipelineEventId,
  PipelineEventView,
} from '../ports/public-types'
import { ProductFlowError } from './errors'
import {
  assertCanonicalEventOrder,
  assertEventPrecedence,
  buildCanonicalEventViews,
  isPipelineEventId,
  PIPELINE_EVENT_METADATA,
} from './pipeline-event-catalog'

function assertEventId(event: PipelineEventId): void {
  if (!event || !isPipelineEventId(event)) {
    throw new ProductFlowError(
      'INVALID_INPUT',
      'PipelineEventId inválido para contrato de evento.',
    )
  }
}

function toContract(view: PipelineEventView): PipelineEventContract {
  const catalog = buildCanonicalEventViews()
  const order_valid =
    assertCanonicalEventOrder(catalog) && assertEventPrecedence(catalog)

  return {
    event: view.event,
    view,
    publisher: view.publisher,
    consumers: view.consumers,
    metadata: { ...PIPELINE_EVENT_METADATA },
    order_valid,
    contracts_only: true,
    execution: false,
    eventBus: false,
    workers: false,
  }
}

/**
 * Factory do serviço de contratos de evento — composição pura.
 * Sem dependências de runtime; sem I/O; sem execução.
 */
export function createPipelineEventContractService(): PipelineEventPort {
  const catalog = buildCanonicalEventViews()

  function resolveView(event: PipelineEventId): PipelineEventView {
    assertEventId(event)
    const view = catalog.find((e) => e.event === event)
    if (!view) {
      throw new ProductFlowError(
        'INVALID_INPUT',
        `Evento de composição não registrado: ${event}`,
      )
    }
    return view
  }

  return {
    async listEvents() {
      return catalog.map((e) => ({ ...e, consumers: [...e.consumers] }))
    },

    async resolveEvent(event) {
      const view = resolveView(event)
      return { ...view, consumers: [...view.consumers] }
    },

    async resolvePublisher(event) {
      return { ...resolveView(event).publisher }
    },

    async resolveConsumers(event) {
      return resolveView(event).consumers.map((c) => ({ ...c }))
    },

    async buildEventContract(event) {
      return toContract(resolveView(event))
    },
  }
}
