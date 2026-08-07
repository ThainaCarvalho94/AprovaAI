/**
 * knowledge_layer/product_publication/internal/in-memory-publication-store
 *
 * Store em memória das publicações de produto (PR-PUB-08).
 * Sem SQL, sem Storage físico, sem providers externos, sem upload.
 */

import type {
  PublicationHistoryRecord,
  PublicationRecord,
  PublicationRepositoryPort,
} from '../ports/publication-repository.port'
import type {
  ProductPublicationScope,
  PublicationHistoryEntry,
} from '../ports/public-types'

function clonePublication(row: PublicationRecord): PublicationRecord {
  return {
    ...row,
    scope: { ...row.scope },
  }
}

function cloneHistory(row: PublicationHistoryRecord): PublicationHistoryRecord {
  return {
    ...row,
    entries: row.entries.map((e) => ({ ...e })),
  }
}

export function createInMemoryPublicationStore(): PublicationRepositoryPort {
  const publications = new Map<string, PublicationRecord>()
  const histories = new Map<string, PublicationHistoryRecord>()

  return {
    async getPublication(
      publicationId: string,
    ): Promise<PublicationRecord | null> {
      const row = publications.get(publicationId)
      return row ? clonePublication(row) : null
    },

    async listPublications(
      scope: ProductPublicationScope,
    ): Promise<readonly PublicationRecord[]> {
      return [...publications.values()]
        .filter(
          (row) =>
            row.scope.workspace_id === scope.workspace_id &&
            row.scope.user_id === scope.user_id &&
            row.scope.scope === scope.scope,
        )
        .map(clonePublication)
    },

    async getHistory(
      publicationId: string,
    ): Promise<PublicationHistoryRecord | null> {
      const row = histories.get(publicationId)
      return row ? cloneHistory(row) : null
    },

    async savePublication(record: PublicationRecord): Promise<void> {
      publications.set(record.publication_id, clonePublication(record))
    },

    async saveHistory(history: PublicationHistoryRecord): Promise<void> {
      histories.set(history.publication_id, cloneHistory(history))
    },

    async appendHistory(
      publicationId: string,
      entry: PublicationHistoryEntry,
    ): Promise<PublicationHistoryRecord> {
      const current = histories.get(publicationId)
      if (!current) {
        throw new Error(
          `PublicationHistory não encontrado para append: ${publicationId}`,
        )
      }
      const next: PublicationHistoryRecord = {
        ...current,
        entries: [...current.entries, { ...entry }],
      }
      histories.set(publicationId, next)
      return cloneHistory(next)
    },
  }
}
