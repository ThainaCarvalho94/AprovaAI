/**
 * knowledge_layer/product_publication/internal/in-memory-history-store
 *
 * Store em memória do histórico de produto (PR-PUB-08).
 * Append-only: nunca modifica entradas anteriores.
 * Sem SQL, sem Storage físico, sem providers externos, sem upload.
 */

import type {
  HistoryRecord,
  HistoryRepositoryPort,
  PublicationVersionRecord,
} from '../ports/history-repository.port'
import type {
  ProductPublicationScope,
  PublicationHistoryEntry,
} from '../ports/public-types'

function cloneHistory(row: HistoryRecord): HistoryRecord {
  return {
    ...row,
    scope: { ...row.scope },
    entries: row.entries.map((e) => ({ ...e })),
  }
}

function cloneVersion(row: PublicationVersionRecord): PublicationVersionRecord {
  return {
    ...row,
    scope: { ...row.scope },
  }
}

export function createInMemoryHistoryStore(): HistoryRepositoryPort {
  const histories = new Map<string, HistoryRecord>()
  const byPublication = new Map<string, string>()
  const versions = new Map<string, PublicationVersionRecord>()

  return {
    async getHistory(historyId: string): Promise<HistoryRecord | null> {
      const row = histories.get(historyId)
      return row ? cloneHistory(row) : null
    },

    async getHistoryByPublication(
      publicationRef: string,
    ): Promise<HistoryRecord | null> {
      const historyId = byPublication.get(publicationRef)
      if (!historyId) return null
      const row = histories.get(historyId)
      return row ? cloneHistory(row) : null
    },

    async listHistories(
      scope: ProductPublicationScope,
    ): Promise<readonly HistoryRecord[]> {
      return [...histories.values()]
        .filter(
          (row) =>
            row.scope.workspace_id === scope.workspace_id &&
            row.scope.user_id === scope.user_id &&
            row.scope.scope === scope.scope,
        )
        .map(cloneHistory)
    },

    async listHistoriesByItem(
      itemRef: string,
    ): Promise<readonly HistoryRecord[]> {
      return [...histories.values()]
        .filter((row) => row.item_ref === itemRef)
        .map(cloneHistory)
    },

    async getVersion(
      versionRef: string,
    ): Promise<PublicationVersionRecord | null> {
      const row = versions.get(versionRef)
      return row ? cloneVersion(row) : null
    },

    async listVersionsByItem(
      itemRef: string,
    ): Promise<readonly PublicationVersionRecord[]> {
      return [...versions.values()]
        .filter((row) => row.item_ref === itemRef)
        .sort((a, b) => a.sequence - b.sequence)
        .map(cloneVersion)
    },

    async listVersionsByPublication(
      publicationRef: string,
    ): Promise<readonly PublicationVersionRecord[]> {
      return [...versions.values()]
        .filter((row) => row.publication_ref === publicationRef)
        .sort((a, b) => a.sequence - b.sequence)
        .map(cloneVersion)
    },

    async saveHistory(history: HistoryRecord): Promise<void> {
      histories.set(history.history_id, cloneHistory(history))
      byPublication.set(history.publication_ref, history.history_id)
    },

    async appendHistory(
      historyId: string,
      entry: PublicationHistoryEntry,
    ): Promise<HistoryRecord> {
      const current = histories.get(historyId)
      if (!current) {
        throw new Error(
          `History não encontrado para append: ${historyId}`,
        )
      }
      const next: HistoryRecord = {
        ...current,
        entries: [...current.entries, { ...entry }],
        updated_at: entry.at,
      }
      histories.set(historyId, next)
      return cloneHistory(next)
    },

    async saveVersion(version: PublicationVersionRecord): Promise<void> {
      if (versions.has(version.version_ref)) {
        throw new Error(
          `PublicationVersion já existe (append-only): ${version.version_ref}`,
        )
      }
      versions.set(version.version_ref, cloneVersion(version))
    },
  }
}
