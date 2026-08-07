/**
 * knowledge_layer/acquisition/services/extraction.service — ExtractionService.
 *
 * PR-KA-05: Extraction Runtime estrutural.
 * Converte conteúdo normalizado em artefatos canônicos:
 *   Source → Document → Version → Chunk
 * Sem OCR inteligente. Sem IA. Sem embeddings. Sem publication.
 * Sem Search. Sem Intelligence. Sem Consumers.
 * Escrita/leitura apenas via CanonicalWritePort / CanonicalReadPort.
 */

import type { AcquisitionJobPort } from '../ports/acquisition-job.port'
import type { AcquisitionJobRecord } from '../ports/acquisition-job.port'
import type { CanonicalReadPort } from '../ports/canonical-read.port'
import type { CanonicalWritePort } from '../ports/canonical-write.port'
import type { ExtractionPolicyPort } from '../ports/extraction-policy.port'
import type { ExtractionServicePort } from '../ports/extraction.port'
import type { SourceServicePort } from '../ports/source.port'
import type {
  AcquisitionJobHistoryEntry,
  ExtractedChunk,
  ExtractedDocument,
  ExtractedVersion,
  ExtractionIssue,
  ExtractionNeed,
  ExtractionResult,
  ExtractionSummary,
  RegisteredSource,
} from '../ports/public-types'
import {
  acquisitionInvalidInput,
  acquisitionInvalidState,
  acquisitionNotFound,
} from './errors'
import { canTransitionAcquisitionJob } from './job-lifecycle'

export type ExtractionServiceDeps = {
  jobs: AcquisitionJobPort
  source: SourceServicePort
  policy: ExtractionPolicyPort
  canonicalRead: CanonicalReadPort
  canonicalWrite: CanonicalWritePort
  createId?: () => string
  now?: () => string
}

function defaultId(): string {
  return (
    globalThis.crypto?.randomUUID?.() ??
    `ext-${Date.now()}-${Math.random().toString(16).slice(2)}`
  )
}

function defaultNow(): string {
  return new Date().toISOString()
}

function historyEntry(
  state: AcquisitionJobHistoryEntry['state'],
  at: string,
  reason: string | null = null,
): AcquisitionJobHistoryEntry {
  return { state, at, reason }
}

function summarize(
  document: ExtractedDocument,
  version: ExtractedVersion | null,
  chunks: readonly ExtractedChunk[],
  issues: readonly ExtractionIssue[],
): ExtractionSummary {
  return {
    source_resolved: true,
    document_created: !document.resolved_existing,
    document_resolved: document.resolved_existing,
    version_created: version != null,
    chunks_created: chunks.length,
    issues: issues.length,
  }
}

export function createExtractionService(
  deps: ExtractionServiceDeps,
): ExtractionServicePort {
  const createId = deps.createId ?? defaultId
  const now = deps.now ?? defaultNow

  async function requireJob(jobId: string): Promise<AcquisitionJobRecord> {
    const job = await deps.jobs.get(jobId)
    if (!job) return acquisitionNotFound('AcquisitionJob', jobId)
    return job
  }

  function buildExtractionResult(
    need: ExtractionNeed,
    sourceId: string,
    document: ExtractedDocument,
    version: ExtractedVersion,
    chunks: readonly ExtractedChunk[],
    issues: readonly ExtractionIssue[] = [],
    summary?: ExtractionSummary,
  ): ExtractionResult {
    return {
      job_id: need.job_id,
      extracted: true,
      source_id: sourceId,
      document: { ...document },
      version: { ...version },
      chunks: chunks.map((c) => ({ ...c })),
      issues: issues.map((i) => ({ ...i })),
      summary: summary ?? summarize(document, version, chunks, issues),
      next_state: 'ready_for_publication_preparation',
      metadata: {
        wired: true,
        phase: 'PR-KA-06',
        status: 'publication-preparation-runtime',
        ocr: false,
        processing: false,
        publication: false,
        publicationPreparation: true,
        search: false,
        intelligence: false,
        interpreted: false,
        embeddings: false,
      },
    }
  }

  async function resolveDocument(
    need: ExtractionNeed,
    source: RegisteredSource,
  ): Promise<ExtractedDocument> {
    const workspaceId = source.scope.workspace_id
    if (!workspaceId) {
      return acquisitionInvalidInput(
        'ExtractionService.resolveDocument',
        'workspace_id é obrigatório',
      )
    }

    const existing = await deps.canonicalRead.findDocumentBySource(
      workspaceId,
      source.source_id,
    )
    if (existing) {
      return { ...existing, resolved_existing: true }
    }

    const title = deps.policy.resolveTitle(
      need.title,
      need.filename,
      source.label,
    )
    const documentType = deps.policy.resolveDocumentType(
      need.document_type,
      need.format,
    )

    const created = await deps.canonicalWrite.createDocument({
      document_id: createId(),
      workspace_id: workspaceId,
      source_id: source.source_id,
      title,
      document_type: documentType,
      scope: source.scope.scope,
    })
    return { ...created, resolved_existing: false }
  }

  async function createVersion(
    need: ExtractionNeed,
    document: ExtractedDocument,
  ): Promise<ExtractedVersion> {
    const existing = await deps.canonicalRead.listVersionsByDocument(
      document.document_id,
    )
    const versionNumber = deps.policy.nextVersionNumber(existing.length)
    const contentHash = deps.policy.contentHash(
      need.content_text,
      need.content_ref,
    )

    const version = await deps.canonicalWrite.createVersion({
      version_id: createId(),
      document_id: document.document_id,
      version_number: versionNumber,
      content_hash: contentHash,
    })

    await deps.canonicalWrite.linkVersionAsCurrent(
      document.document_id,
      version.version_id,
    )

    const linked = await deps.canonicalRead.getVersion(version.version_id)
    return linked ?? version
  }

  async function buildChunks(
    need: ExtractionNeed,
    version: ExtractedVersion,
  ): Promise<readonly ExtractedChunk[]> {
    const planned = deps.policy.planChunks(
      need.content_text,
      need.content_ref,
    )
    const inputs = planned.map((p) => ({
      chunk_id: createId(),
      version_id: version.version_id,
      document_id: version.document_id,
      ordinal: p.ordinal,
      content_ref: p.content_ref,
      text: p.text,
    }))
    return deps.canonicalWrite.createChunks(inputs)
  }

  return {
    resolveDocument,
    createVersion,
    buildChunks,
    buildExtractionResult,

    async extract(need: ExtractionNeed): Promise<ExtractionResult> {
      const job = await requireJob(need.job_id)
      if (job.state !== 'ready_for_extraction') {
        return acquisitionInvalidState(
          'AcquisitionJob',
          need.job_id,
          'ready_for_extraction',
          job.state,
        )
      }

      const source = await deps.source.resolveSource(job.source_id)
      const document = await resolveDocument(need, source)
      const version = await createVersion(need, document)
      const chunks = await buildChunks(need, version)

      const linkedDocument =
        (await deps.canonicalRead.getDocument(document.document_id)) ?? document

      // Preserva cadeia canônica: cada chunk resolve Source → Document → Version.
      const issues: ExtractionIssue[] = []
      for (const chunk of chunks) {
        const trail = await deps.canonicalRead.resolveTrail({
          chunk_id: chunk.chunk_id,
          version_id: version.version_id,
          document_id: linkedDocument.document_id,
        })
        if (!trail || trail.source_id !== source.source_id) {
          issues.push({
            code: 'CANONICAL_CHAIN_BROKEN',
            message: `cadeia canônica quebrada para chunk ${chunk.chunk_id}`,
            stage: 'chunk',
          })
        }
      }

      const result = buildExtractionResult(
        need,
        source.source_id,
        { ...linkedDocument, resolved_existing: document.resolved_existing },
        version,
        chunks,
        issues,
      )

      if (!canTransitionAcquisitionJob(job.state, 'extracted')) {
        return acquisitionInvalidState(
          'AcquisitionJob',
          need.job_id,
          'transição para extracted',
          job.state,
        )
      }
      await deps.jobs.appendHistory(
        need.job_id,
        historyEntry('extracted', now()),
      )

      if (
        !canTransitionAcquisitionJob(
          'extracted',
          'ready_for_publication_preparation',
        )
      ) {
        return acquisitionInvalidState(
          'AcquisitionJob',
          need.job_id,
          'transição para ready_for_publication_preparation',
          'extracted',
        )
      }
      await deps.jobs.appendHistory(
        need.job_id,
        historyEntry('ready_for_publication_preparation', now()),
      )

      return result
    },
  }
}
