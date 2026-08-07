/**
 * knowledge_layer/product_publication/internal/in-memory-import-store
 *
 * Store em memória do Import Orchestration (PR-PUB-04).
 * Sem SQL, sem Storage físico, sem providers externos, sem upload.
 */

import type {
  ImportHistoryRecord,
  ImportRecord,
  ImportRepositoryPort,
} from '../ports/import-repository.port'
import type {
  ImportHistoryEntry,
  ProductPublicationScope,
} from '../ports/public-types'

function cloneImport(row: ImportRecord): ImportRecord {
  return {
    ...row,
    scope: { ...row.scope },
  }
}

function cloneHistory(row: ImportHistoryRecord): ImportHistoryRecord {
  return {
    ...row,
    entries: row.entries.map((e) => ({ ...e })),
  }
}

export function createInMemoryImportStore(): ImportRepositoryPort {
  const imports = new Map<string, ImportRecord>()
  const histories = new Map<string, ImportHistoryRecord>()

  return {
    async getImport(importId: string): Promise<ImportRecord | null> {
      const row = imports.get(importId)
      return row ? cloneImport(row) : null
    },

    async listImports(
      scope: ProductPublicationScope,
    ): Promise<readonly ImportRecord[]> {
      return [...imports.values()]
        .filter(
          (row) =>
            row.scope.workspace_id === scope.workspace_id &&
            row.scope.user_id === scope.user_id &&
            row.scope.scope === scope.scope,
        )
        .map(cloneImport)
    },

    async getHistory(importId: string): Promise<ImportHistoryRecord | null> {
      const row = histories.get(importId)
      return row ? cloneHistory(row) : null
    },

    async saveImport(record: ImportRecord): Promise<void> {
      imports.set(record.import_id, cloneImport(record))
    },

    async saveHistory(history: ImportHistoryRecord): Promise<void> {
      histories.set(history.import_id, cloneHistory(history))
    },

    async appendHistory(
      importId: string,
      entry: ImportHistoryEntry,
    ): Promise<ImportHistoryRecord> {
      const current = histories.get(importId)
      if (!current) {
        throw new Error(
          `ImportHistory não encontrado para append: ${importId}`,
        )
      }
      const next: ImportHistoryRecord = {
        ...current,
        entries: [...current.entries, { ...entry }],
      }
      histories.set(importId, next)
      return cloneHistory(next)
    },
  }
}
