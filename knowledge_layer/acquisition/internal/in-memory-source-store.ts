/**
 * knowledge_layer/acquisition/internal/in-memory-source-store
 *
 * Store em memória de Sources registradas (PR-KA-02).
 * Sem Asset, sem bytes, sem path, sem SQL.
 */

import type { RegisteredSource } from '../ports/public-types'

export type AcquisitionSourceStore = {
  save(source: RegisteredSource): Promise<void>
  get(sourceId: string): Promise<RegisteredSource | null>
}

export function createInMemoryAcquisitionSourceStore(): AcquisitionSourceStore {
  const sources = new Map<string, RegisteredSource>()

  return {
    async save(source: RegisteredSource): Promise<void> {
      sources.set(source.source_id, {
        ...source,
        scope: { ...source.scope },
      })
    },

    async get(sourceId: string): Promise<RegisteredSource | null> {
      const row = sources.get(sourceId)
      if (!row) return null
      return {
        ...row,
        scope: { ...row.scope },
      }
    },
  }
}
