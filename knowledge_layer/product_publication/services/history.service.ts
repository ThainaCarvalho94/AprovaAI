/**
 * knowledge_layer/product_publication/services/history.service
 *
 * PR-PUB-08: History & Versioning Surface — registra histórico de publicação.
 * Append-only. Nunca cria Version canônica.
 * Nunca altera Source / Document / Chunk / Foundation / Acquisition.
 * Nunca executa Search / Intelligence / upload / Storage / processing.
 */

import type { CanonicalReferencePort } from '../ports/canonical-reference.port'
import type { HistoryRepositoryPort } from '../ports/history-repository.port'
import type {
  HistoryRecord,
  PublicationVersionRecord,
} from '../ports/history-records'
import type { HistoryServicePort } from '../ports/history.port'
import type { PublicationReadPort } from '../ports/publication-read.port'
import type {
  HistoryNeed,
  HistorySummary,
  ProductPublicationScope,
  PublicationHistoryView,
  PublicationTimeline,
  PublicationVersionView,
} from '../ports/public-types'
import { KlProductPublicationError } from './errors'
import {
  HISTORY_AVAILABLE,
  HISTORY_RECORDED_EVENT,
  PUBLISHED_EVENT,
} from './history-lifecycle'

export type HistoryServiceDeps = {
  history: HistoryRepositoryPort
  /** Leitura da publicação de produto — verifica published; nunca escreve. */
  publications: PublicationReadPort
  canonical: CanonicalReferencePort
  createId?: () => string
  now?: () => string
}

function defaultId(): string {
  return (
    globalThis.crypto?.randomUUID?.() ??
    `hist-${Date.now()}-${Math.random().toString(16).slice(2)}`
  )
}

function defaultNow(): string {
  return new Date().toISOString()
}

function invalidInput(op: string, detail: string): never {
  throw new KlProductPublicationError(
    'INVALID_INPUT',
    `HistoryService.${op}: ${detail}`,
  )
}

function invalidState(op: string, detail: string): never {
  throw new KlProductPublicationError(
    'INVALID_STATE',
    `HistoryService.${op}: ${detail}`,
  )
}

function notFound(entity: string, id: string): never {
  throw new KlProductPublicationError(
    'NOT_FOUND',
    `HistoryService: ${entity} não encontrado: ${id}`,
  )
}

function toHistoryView(record: HistoryRecord): PublicationHistoryView {
  return {
    history_id: record.history_id,
    publication_ref: record.publication_ref,
    item_ref: record.item_ref,
    version_ref: record.version_ref,
    document_ref: record.document_ref,
    status: record.status,
    entries: record.entries.map((e) => ({ ...e })),
    empty: record.entries.length === 0,
    metadata: {
      wired: true,
      phase: 'PR-PUB-08',
      status: 'monitoring-surface-runtime',
      append_only: true,
      history_service: true,
      creates_canonical_version: false,
      mutates_foundation: false,
      upload: false,
      processing: false,
      search: false,
      intelligence: false,
    },
  }
}

function toVersionView(
  record: PublicationVersionRecord,
  canonicalReady: boolean | null,
): PublicationVersionView {
  return {
    version_ref: record.version_ref,
    history_id: record.history_id,
    publication_ref: record.publication_ref,
    item_ref: record.item_ref,
    document_ref: record.document_ref,
    canonical_version_ref: record.canonical_version_ref,
    canonical_ready: canonicalReady,
    sequence: record.sequence,
    at: record.at,
    empty: false,
    metadata: {
      wired: true,
      phase: 'PR-PUB-08',
      status: 'monitoring-surface-runtime',
      append_only: true,
      creates_canonical_version: false,
      mutates_foundation: false,
      upload: false,
      processing: false,
      search: false,
      intelligence: false,
    },
  }
}

export function createHistoryService(
  deps: HistoryServiceDeps,
): HistoryServicePort {
  const createId = deps.createId ?? defaultId
  const now = deps.now ?? defaultNow
  const repo = deps.history
  const publications = deps.publications
  const canonical = deps.canonical

  async function resolveCanonicalReady(
    canonicalVersionRef: string | null,
  ): Promise<boolean | null> {
    if (!canonicalVersionRef) return null
    try {
      const view = await canonical.getById(canonicalVersionRef)
      if (!view) return null
      return canonical.isReady(view.publication_state)
    } catch {
      // Foundation Version scaffold / NOT_WIRED — observação soft; sem mutação.
      return null
    }
  }

  return {
    async recordHistory(need: HistoryNeed): Promise<PublicationHistoryView> {
      if (!need?.scope?.workspace_id) {
        return invalidInput('recordHistory', 'workspace_id é obrigatório')
      }
      if (!need.publication_ref) {
        return invalidInput('recordHistory', 'publication_ref é obrigatório')
      }

      const publication = await publications.getPublication(
        need.publication_ref,
      )
      if (!publication) {
        return notFound('Publication', need.publication_ref)
      }
      if (publication.status !== 'published') {
        return invalidState(
          'recordHistory',
          `publicação deve estar published; status=${publication.status}`,
        )
      }

      const at = now()
      const scope: ProductPublicationScope = {
        workspace_id: need.scope.workspace_id,
        user_id: need.scope.user_id ?? null,
        scope: need.scope.scope ?? null,
      }
      const itemRef = need.item_ref ?? publication.item_ref
      const documentRef = need.document_ref
      const canonicalVersionRef = need.canonical_version_ref

      let record = await repo.getHistoryByPublication(need.publication_ref)
      if (!record) {
        record = {
          history_id: createId(),
          publication_ref: need.publication_ref,
          item_ref: itemRef,
          version_ref: null,
          document_ref: documentRef,
          canonical_version_ref: canonicalVersionRef,
          status: HISTORY_AVAILABLE,
          scope,
          entries: [],
          created_at: at,
          updated_at: at,
        }
        await repo.saveHistory(record)
        await repo.appendHistory(record.history_id, {
          event: PUBLISHED_EVENT,
          at,
          status: 'published',
          acquisition_state: publication.acquisition_state,
          reason: need.reason,
        })
      }

      const existingVersions = itemRef
        ? await repo.listVersionsByItem(itemRef)
        : await repo.listVersionsByPublication(need.publication_ref)
      const sequence = existingVersions.length + 1
      const versionRef = need.version_ref ?? createId()

      const version: PublicationVersionRecord = {
        version_ref: versionRef,
        history_id: record.history_id,
        publication_ref: need.publication_ref,
        item_ref: itemRef,
        document_ref: documentRef,
        canonical_version_ref: canonicalVersionRef,
        sequence,
        at: now(),
        scope,
      }
      await repo.saveVersion(version)

      const recorded = await repo.appendHistory(record.history_id, {
        event: need.event ?? HISTORY_RECORDED_EVENT,
        at: now(),
        status: 'published',
        acquisition_state: publication.acquisition_state,
        reason: need.reason,
      })

      const next: HistoryRecord = {
        ...recorded,
        version_ref: versionRef,
        document_ref: documentRef ?? recorded.document_ref,
        canonical_version_ref:
          canonicalVersionRef ?? recorded.canonical_version_ref,
        item_ref: itemRef ?? recorded.item_ref,
        status: HISTORY_AVAILABLE,
        updated_at: now(),
      }
      await repo.saveHistory(next)

      return toHistoryView(next)
    },

    async resolvePublicationVersion(
      versionRef: string,
    ): Promise<PublicationVersionView> {
      if (!versionRef) {
        return invalidInput(
          'resolvePublicationVersion',
          'version_ref é obrigatório',
        )
      }
      const record = await repo.getVersion(versionRef)
      if (!record) return notFound('PublicationVersion', versionRef)
      const canonicalReady = await resolveCanonicalReady(
        record.canonical_version_ref,
      )
      return toVersionView(record, canonicalReady)
    },

    async listHistory(
      scope: ProductPublicationScope,
    ): Promise<readonly PublicationHistoryView[]> {
      if (!scope?.workspace_id) {
        return invalidInput('listHistory', 'workspace_id é obrigatório')
      }
      const rows = await repo.listHistories(scope)
      return rows.map(toHistoryView)
    },

    async resolveTimeline(itemRef: string): Promise<PublicationTimeline> {
      if (!itemRef) {
        return invalidInput('resolveTimeline', 'item_ref é obrigatório')
      }
      const histories = await repo.listHistoriesByItem(itemRef)
      const versions = await repo.listVersionsByItem(itemRef)

      const events: PublicationTimeline['events'][number][] = []
      for (const history of histories) {
        for (const entry of history.entries) {
          events.push({
            at: entry.at,
            event: entry.event,
            publication_ref: history.publication_ref,
            version_ref: history.version_ref,
            status: entry.status ?? history.status,
            reason: entry.reason,
          })
        }
      }
      for (const version of versions) {
        events.push({
          at: version.at,
          event: 'version_surface',
          publication_ref: version.publication_ref,
          version_ref: version.version_ref,
          status: HISTORY_AVAILABLE,
          reason: null,
        })
      }

      events.sort((a, b) => a.at.localeCompare(b.at))

      return {
        item_ref: itemRef,
        events,
        version_count: versions.length,
        history_count: histories.length,
        empty: events.length === 0,
        metadata: {
          wired: true,
          phase: 'PR-PUB-08',
          status: 'monitoring-surface-runtime',
          append_only: true,
          creates_canonical_version: false,
          mutates_foundation: false,
        },
      }
    },

    async getHistorySummary(
      scope: ProductPublicationScope,
    ): Promise<HistorySummary> {
      if (!scope?.workspace_id) {
        return invalidInput('getHistorySummary', 'workspace_id é obrigatório')
      }
      const rows = await repo.listHistories(scope)
      let entryCount = 0
      let versionCount = 0
      for (const row of rows) {
        entryCount += row.entries.length
        const versions = await repo.listVersionsByPublication(
          row.publication_ref,
        )
        versionCount += versions.length
      }
      return {
        workspace_id: scope.workspace_id,
        history_count: rows.length,
        entry_count: entryCount,
        version_count: versionCount,
        empty: rows.length === 0,
        metadata: {
          wired: true,
          phase: 'PR-PUB-08',
          status: 'monitoring-surface-runtime',
          append_only: true,
          history_service: true,
          creates_canonical_version: false,
        },
      }
    },
  }
}
