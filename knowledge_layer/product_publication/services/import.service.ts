/**
 * knowledge_layer/product_publication/services/import.service
 *
 * PR-PUB-04: Import Orchestration Runtime.
 * Orquestra intenção de import; delega aquisição a Knowledge Services.
 * Sem upload físico, Storage, OCR, parsing, Validation, Normalization,
 * Extraction, Publication Preparation ou Publication.
 */

import type { ImportRepositoryPort } from '../ports/import-repository.port'
import type { ImportRecord } from '../ports/import-records'
import type { ImportServicePort } from '../ports/import.port'
import type { KnowledgeAcquisitionPort } from '../ports/knowledge-acquisition.port'
import type {
  ImportHistory,
  ImportHistoryEntry,
  ImportNeed,
  ImportSummary,
  ImportView,
  ProductPublicationScope,
} from '../ports/public-types'
import { KlProductPublicationError } from './errors'
import {
  canDispatchImport,
  canQueueImport,
  canRegisterImport,
} from './import-lifecycle'

export type ImportServiceDeps = {
  imports: ImportRepositoryPort
  acquisition: KnowledgeAcquisitionPort
  createId?: () => string
  now?: () => string
}

function defaultId(): string {
  return (
    globalThis.crypto?.randomUUID?.() ??
    `imp-${Date.now()}-${Math.random().toString(16).slice(2)}`
  )
}

function defaultNow(): string {
  return new Date().toISOString()
}

function invalidInput(op: string, detail: string): never {
  throw new KlProductPublicationError(
    'INVALID_INPUT',
    `ImportService.${op}: ${detail}`,
  )
}

function notFound(entity: string, id: string): never {
  throw new KlProductPublicationError(
    'NOT_FOUND',
    `ImportService: ${entity} não encontrado: ${id}`,
  )
}

function invalidState(
  entity: string,
  id: string,
  action: string,
  state: string,
): never {
  throw new KlProductPublicationError(
    'INVALID_STATE',
    `ImportService: ${entity} ${id} não permite ${action} no estado ${state}`,
  )
}

const IMPORT_CHANNELS = new Set([
  'manual',
  'drag_drop',
  'batch',
  'connector',
])

const SOURCE_KINDS = new Set([
  'official',
  'personal',
  'imported',
  'connector',
])

function toImportView(record: ImportRecord): ImportView {
  return {
    import_id: record.import_id,
    state: record.state,
    scope: { ...record.scope },
    channel: record.channel,
    asset_ref: record.asset_ref,
    source_ref: record.source_ref,
    job_ref: record.job_ref,
    reason: record.reason,
    empty: false,
    metadata: {
      wired: true,
      phase: 'PR-PUB-08',
      status: 'monitoring-surface-runtime',
      upload: false,
      processing: false,
      publication: false,
      orchestrates_only: true,
    },
  }
}

function toSummary(
  record: ImportRecord,
  historyEntries: number,
): ImportSummary {
  return {
    import_id: record.import_id,
    workspace_id: record.scope.workspace_id,
    state: record.state,
    channel: record.channel,
    source_ref: record.source_ref,
    job_ref: record.job_ref,
    history_entries: historyEntries,
    empty: false,
    metadata: {
      wired: true,
      phase: 'PR-PUB-08',
      status: 'monitoring-surface-runtime',
      orchestrates_only: true,
    },
  }
}

function toHistoryView(history: {
  history_id: string
  import_id: string
  entries: readonly ImportHistoryEntry[]
}): ImportHistory {
  return {
    history_id: history.history_id,
    import_id: history.import_id,
    entries: history.entries.map((e) => ({ ...e })),
    empty: history.entries.length === 0,
    metadata: {
      wired: true,
      phase: 'PR-PUB-08',
      status: 'monitoring-surface-runtime',
      append_only: true,
    },
  }
}

export function createImportService(deps: ImportServiceDeps): ImportServicePort {
  const createId = deps.createId ?? defaultId
  const now = deps.now ?? defaultNow
  const repo = deps.imports
  const acquisition = deps.acquisition

  async function requireImport(importId: string): Promise<ImportRecord> {
    const record = await repo.getImport(importId)
    if (!record) return notFound('Import', importId)
    return record
  }

  async function append(
    importId: string,
    event: string,
    opts: {
      state?: ImportHistoryEntry['state']
      reason?: string | null
      source_ref?: string | null
      job_ref?: string | null
    } = {},
  ): Promise<void> {
    await repo.appendHistory(importId, {
      event,
      at: now(),
      state: opts.state ?? null,
      reason: opts.reason ?? null,
      source_ref: opts.source_ref ?? null,
      job_ref: opts.job_ref ?? null,
    })
  }

  return {
    async createImport(need: ImportNeed): Promise<ImportView> {
      if (!need?.scope?.workspace_id) {
        return invalidInput('createImport', 'workspace_id é obrigatório')
      }
      if (!need.channel || !IMPORT_CHANNELS.has(need.channel)) {
        return invalidInput('createImport', 'channel inválido')
      }
      if (!need.source_kind || !SOURCE_KINDS.has(need.source_kind)) {
        return invalidInput('createImport', 'source_kind inválido')
      }

      const at = now()
      const record: ImportRecord = {
        import_id: createId(),
        state: 'created',
        scope: {
          workspace_id: need.scope.workspace_id,
          user_id: need.scope.user_id ?? null,
          scope: need.scope.scope ?? null,
        },
        channel: need.channel,
        intent: need.intent,
        asset_ref: need.asset_ref,
        source_label: need.source_label,
        source_kind: need.source_kind,
        format_hint: need.format_hint,
        library_id: need.library_id,
        source_ref: null,
        job_ref: null,
        reason: null,
        created_at: at,
        updated_at: at,
      }

      await repo.saveImport(record)
      await repo.saveHistory({
        history_id: createId(),
        import_id: record.import_id,
        entries: [],
      })
      await append(record.import_id, 'import_created', {
        state: 'created',
      })

      return toImportView(record)
    },

    async registerImport(importId: string): Promise<ImportView> {
      const record = await requireImport(importId)
      if (!canRegisterImport(record.state, record.source_ref)) {
        return invalidState('Import', importId, 'register', record.state)
      }

      const registered = await acquisition.registerSource({
        source: {
          kind: record.source_kind,
          label: record.source_label,
          external_ref: record.asset_ref,
        },
        channel: record.channel,
        scope: {
          workspace_id: record.scope.workspace_id,
          user_id: record.scope.user_id,
          scope: record.scope.scope,
        },
      })

      const updated: ImportRecord = {
        ...record,
        source_ref: registered.source_id,
        updated_at: now(),
      }
      await repo.saveImport(updated)
      await append(importId, 'import_registered', {
        state: updated.state,
        source_ref: registered.source_id,
      })
      return toImportView(updated)
    },

    async queueImport(importId: string): Promise<ImportView> {
      const record = await requireImport(importId)
      if (!canQueueImport(record.state, record.source_ref)) {
        return invalidState('Import', importId, 'queue', record.state)
      }

      const updated: ImportRecord = {
        ...record,
        state: 'queued',
        updated_at: now(),
      }
      await repo.saveImport(updated)
      await append(importId, 'import_queued', {
        state: 'queued',
        source_ref: updated.source_ref,
      })
      return toImportView(updated)
    },

    async dispatchToAcquisition(importId: string): Promise<ImportView> {
      const record = await requireImport(importId)
      if (!canDispatchImport(record.state)) {
        return invalidState('Import', importId, 'dispatch', record.state)
      }

      try {
        const job = await acquisition.createJob({
          intent: record.intent,
          channel: record.channel,
          scope: {
            workspace_id: record.scope.workspace_id,
            user_id: record.scope.user_id,
            scope: record.scope.scope,
          },
          source: {
            kind: record.source_kind,
            label: record.source_label,
            external_ref: record.asset_ref,
          },
          format_hint: record.format_hint,
        })

        const updated: ImportRecord = {
          ...record,
          state: 'waiting_acquisition',
          job_ref: job.job_id,
          reason: null,
          updated_at: now(),
        }
        await repo.saveImport(updated)
        await append(importId, 'import_dispatched', {
          state: 'waiting_acquisition',
          source_ref: updated.source_ref,
          job_ref: job.job_id,
        })
        return toImportView(updated)
      } catch (err) {
        const reason =
          err instanceof Error ? err.message : 'dispatch_to_acquisition_failed'
        const failed: ImportRecord = {
          ...record,
          state: 'failed',
          reason,
          updated_at: now(),
        }
        await repo.saveImport(failed)
        await append(importId, 'import_failed', {
          state: 'failed',
          reason,
          source_ref: failed.source_ref,
        })
        return toImportView(failed)
      }
    },

    async resolveImport(importId: string): Promise<ImportView> {
      const record = await requireImport(importId)
      return toImportView(record)
    },

    async listImports(
      scope: ProductPublicationScope,
    ): Promise<readonly ImportView[]> {
      if (!scope?.workspace_id) {
        return invalidInput('listImports', 'workspace_id é obrigatório')
      }
      const rows = await repo.listImports(scope)
      return rows.map(toImportView)
    },

    async getSummary(importId: string): Promise<ImportSummary> {
      const record = await requireImport(importId)
      const history = await repo.getHistory(importId)
      return toSummary(record, history?.entries.length ?? 0)
    },

    async getHistory(importId: string): Promise<ImportHistory> {
      await requireImport(importId)
      const history = await repo.getHistory(importId)
      if (!history) return notFound('ImportHistory', importId)
      return toHistoryView(history)
    },
  }
}
