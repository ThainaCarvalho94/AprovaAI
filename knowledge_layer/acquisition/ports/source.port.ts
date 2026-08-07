/**
 * knowledge_layer/acquisition/ports/source.port — contrato Source.
 *
 * Registro / resolução de fonte no intake. Sem Asset, sem SQL, sem curadoria LE.
 */

import type {
  AcquisitionChannel,
  AcquisitionScope,
  RegisteredSource,
  SourceDescriptor,
} from './public-types'

export type RegisterSourceInput = {
  source: SourceDescriptor
  channel: AcquisitionChannel
  scope: AcquisitionScope
}

export type SourceServicePort = {
  /** Registra Source estruturalmente — sem bytes / path / storage. */
  registerSource(input: RegisterSourceInput): Promise<RegisteredSource>

  /** Resolve Source previamente registrada. */
  resolveSource(sourceId: string): Promise<RegisteredSource>
}
