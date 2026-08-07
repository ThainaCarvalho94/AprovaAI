/**
 * knowledge_layer/product_publication/services/publication.service
 *
 * PR-PUB-08: Product Publication Runtime — decisão de publicação lógica.
 * Publica somente quando KS.acquisition.resolveJob indica ready_for_publication.
 * Nunca executa Acquisition / Validation / Extraction / Processing /
 * Search / Intelligence / upload / Storage.
 */

import type { KnowledgePublicationPort } from '../ports/knowledge-publication.port'
import type { PublicationRepositoryPort } from '../ports/publication-repository.port'
import type { PublicationRecord } from '../ports/publication-records'
import type { PublicationServicePort } from '../ports/publication.port'
import type {
  ProductPublicationScope,
  PublicationHistoryEntry,
  PublicationNeed,
  PublicationResult,
  PublicationSummary,
  PublishedItemView,
} from '../ports/public-types'
import { KlProductPublicationError } from './errors'
import {
  canPublishFromAcquisitionState,
  READY_FOR_PUBLICATION,
} from './publication-lifecycle'

export type PublicationServiceDeps = {
  publications: PublicationRepositoryPort
  acquisition: KnowledgePublicationPort
  createId?: () => string
  now?: () => string
}

function defaultId(): string {
  return (
    globalThis.crypto?.randomUUID?.() ??
    `pub-${Date.now()}-${Math.random().toString(16).slice(2)}`
  )
}

function defaultNow(): string {
  return new Date().toISOString()
}

function invalidInput(op: string, detail: string): never {
  throw new KlProductPublicationError(
    'INVALID_INPUT',
    `PublicationService.${op}: ${detail}`,
  )
}

function notFound(entity: string, id: string): never {
  throw new KlProductPublicationError(
    'NOT_FOUND',
    `PublicationService: ${entity} não encontrado: ${id}`,
  )
}

function toResult(record: PublicationRecord): PublicationResult {
  return {
    publication_id: record.publication_id,
    job_ref: record.job_ref,
    item_ref: record.item_ref,
    status: record.status,
    acquisition_state: record.acquisition_state,
    scope: { ...record.scope },
    reason: record.reason,
    empty: false,
    metadata: {
      wired: true,
      phase: 'PR-PUB-08',
      status: 'monitoring-surface-runtime',
      publishes_only: true,
      owns_job_truth: false,
      acquire_equals_publish: false,
      upload: false,
      processing: false,
      search: false,
      intelligence: false,
    },
  }
}

function toSummary(
  record: PublicationRecord,
  historyEntries: number,
): PublicationSummary {
  return {
    publication_id: record.publication_id,
    workspace_id: record.scope.workspace_id,
    job_ref: record.job_ref,
    item_ref: record.item_ref,
    status: record.status,
    history_entries: historyEntries,
    empty: false,
    metadata: {
      wired: true,
      phase: 'PR-PUB-08',
      status: 'monitoring-surface-runtime',
      publishes_only: true,
    },
  }
}

function toPublishedItemView(record: PublicationRecord): PublishedItemView {
  return {
    publication_id: record.publication_id,
    job_ref: record.job_ref,
    item_ref: record.item_ref,
    status: record.status,
    acquisition_state: record.acquisition_state,
    scope: { ...record.scope },
    reason: record.reason,
    published: record.status === 'published',
    empty: false,
    metadata: {
      wired: true,
      phase: 'PR-PUB-08',
      status: 'monitoring-surface-runtime',
      publishes_only: true,
      owns_job_truth: false,
      acquire_equals_publish: false,
      upload: false,
      processing: false,
      search: false,
      intelligence: false,
    },
  }
}

export function createPublicationService(
  deps: PublicationServiceDeps,
): PublicationServicePort {
  const createId = deps.createId ?? defaultId
  const now = deps.now ?? defaultNow
  const repo = deps.publications
  const acquisition = deps.acquisition

  async function requirePublication(
    publicationId: string,
  ): Promise<PublicationRecord> {
    const record = await repo.getPublication(publicationId)
    if (!record) return notFound('Publication', publicationId)
    return record
  }

  async function append(
    publicationId: string,
    event: string,
    opts: {
      status?: PublicationHistoryEntry['status']
      acquisition_state?: string | null
      reason?: string | null
    } = {},
  ): Promise<void> {
    await repo.appendHistory(publicationId, {
      event,
      at: now(),
      status: opts.status ?? null,
      acquisition_state: opts.acquisition_state ?? null,
      reason: opts.reason ?? null,
    })
  }

  return {
    async publish(need: PublicationNeed): Promise<PublicationResult> {
      if (!need?.scope?.workspace_id) {
        return invalidInput('publish', 'workspace_id é obrigatório')
      }
      if (!need.job_ref) {
        return invalidInput('publish', 'job_ref é obrigatório')
      }

      const job = await acquisition.resolveJob(need.job_ref)
      const at = now()
      const scope: ProductPublicationScope = {
        workspace_id: need.scope.workspace_id,
        user_id: need.scope.user_id ?? null,
        scope: need.scope.scope ?? null,
      }

      if (!canPublishFromAcquisitionState(job.state)) {
        // publish() só conclui published em ready_for_publication;
        // demais estados Acquisition → terminal failed (sem executar Acquisition).
        const failed: PublicationRecord = {
          publication_id: createId(),
          job_ref: need.job_ref,
          item_ref: need.item_ref,
          status: 'failed',
          acquisition_state: job.state,
          scope,
          reason: `publicação exige ${READY_FOR_PUBLICATION}; job em ${job.state}`,
          channel_hint: need.channel_hint,
          created_at: at,
          updated_at: at,
        }
        await repo.savePublication(failed)
        await repo.saveHistory({
          history_id: createId(),
          publication_id: failed.publication_id,
          entries: [],
        })
        await append(failed.publication_id, 'publication_rejected', {
          status: 'failed',
          acquisition_state: job.state,
          reason: failed.reason,
        })
        return toResult(failed)
      }

      const record: PublicationRecord = {
        publication_id: createId(),
        job_ref: need.job_ref,
        item_ref: need.item_ref,
        status: 'ready_for_publication',
        acquisition_state: job.state,
        scope,
        reason: null,
        channel_hint: need.channel_hint,
        created_at: at,
        updated_at: at,
      }

      await repo.savePublication(record)
      await repo.saveHistory({
        history_id: createId(),
        publication_id: record.publication_id,
        entries: [],
      })
      await append(record.publication_id, 'publication_ready', {
        status: 'ready_for_publication',
        acquisition_state: job.state,
      })

      const published: PublicationRecord = {
        ...record,
        status: 'published',
        updated_at: now(),
      }
      await repo.savePublication(published)
      await append(published.publication_id, 'published', {
        status: 'published',
        acquisition_state: job.state,
      })

      return toResult(published)
    },

    async resolvePublication(publicationId: string): Promise<PublicationResult> {
      const record = await requirePublication(publicationId)
      return toResult(record)
    },

    async listPublications(
      scope: ProductPublicationScope,
    ): Promise<readonly PublicationSummary[]> {
      if (!scope?.workspace_id) {
        return invalidInput('listPublications', 'workspace_id é obrigatório')
      }
      const rows = await repo.listPublications(scope)
      const summaries: PublicationSummary[] = []
      for (const row of rows) {
        const history = await repo.getHistory(row.publication_id)
        summaries.push(toSummary(row, history?.entries.length ?? 0))
      }
      return summaries
    },

    async getPublication(publicationId: string): Promise<PublicationResult> {
      const record = await requirePublication(publicationId)
      return toResult(record)
    },

    async buildPublicationView(
      publicationId: string,
    ): Promise<PublishedItemView> {
      const record = await requirePublication(publicationId)
      return toPublishedItemView(record)
    },
  }
}
