/**
 * knowledge_layer/acquisition/services/source.service — SourceService.
 *
 * PR-KA-02: registerSource / resolveSource.
 * Sem Asset / bytes / path / SQL / upload físico.
 */

import type { AcquisitionChannelPort } from '../ports/acquisition-channel.port'
import type {
  RegisterSourceInput,
  SourceServicePort,
} from '../ports/source.port'
import type { RegisteredSource } from '../ports/public-types'
import type { AcquisitionSourceStore } from '../internal/in-memory-source-store'
import {
  acquisitionInvalidChannel,
  acquisitionInvalidInput,
  acquisitionNotFound,
} from './errors'

export type SourceServiceDeps = {
  sourceStore: AcquisitionSourceStore
  channels: AcquisitionChannelPort
  createId?: () => string
  now?: () => string
}

function defaultId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `src-${Date.now()}-${Math.random()}`
}

function defaultNow(): string {
  return new Date().toISOString()
}

export function createSourceService(deps: SourceServiceDeps): SourceServicePort {
  const createId = deps.createId ?? defaultId
  const now = deps.now ?? defaultNow

  return {
    async registerSource(input: RegisterSourceInput): Promise<RegisteredSource> {
      if (!input.scope?.workspace_id) {
        return acquisitionInvalidInput(
          'SourceService.registerSource',
          'workspace_id é obrigatório',
        )
      }
      if (!(await deps.channels.isRegistered(input.channel))) {
        return acquisitionInvalidChannel(
          input.channel,
          'canal não registrado como intake estrutural',
        )
      }
      if (!input.source?.kind) {
        return acquisitionInvalidInput(
          'SourceService.registerSource',
          'source.kind é obrigatório',
        )
      }

      const registered: RegisteredSource = {
        source_id: createId(),
        kind: input.source.kind,
        label: input.source.label ?? null,
        external_ref: input.source.external_ref ?? null,
        channel: input.channel,
        scope: {
          workspace_id: input.scope.workspace_id,
          user_id: input.scope.user_id ?? null,
          scope: input.scope.scope ?? null,
        },
        registered_at: now(),
      }

      await deps.sourceStore.save(registered)
      return {
        ...registered,
        scope: { ...registered.scope },
      }
    },

    async resolveSource(sourceId: string): Promise<RegisteredSource> {
      const row = await deps.sourceStore.get(sourceId)
      if (!row) {
        return acquisitionNotFound('RegisteredSource', sourceId)
      }
      return {
        ...row,
        scope: { ...row.scope },
      }
    },
  }
}
