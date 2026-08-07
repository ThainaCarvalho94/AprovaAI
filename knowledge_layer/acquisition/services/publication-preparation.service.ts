/**
 * knowledge_layer/acquisition/services/publication-preparation.service
 *
 * PublicationPreparationService — PR-KA-06 Publication Preparation Runtime.
 * Verifica se artefatos extraídos podem seguir para publicação.
 * Nunca publica. Nunca indexa. Nunca interpreta. Nunca recomenda.
 * Leitura apenas via CanonicalReadPort. Elegibilidade via PublicationEligibilityPort.
 */

import type { AcquisitionJobPort } from '../ports/acquisition-job.port'
import type { AcquisitionJobRecord } from '../ports/acquisition-job.port'
import type { CanonicalReadPort } from '../ports/canonical-read.port'
import type { PublicationEligibilityPort } from '../ports/publication-eligibility.port'
import type {
  CanonicalChainValidation,
  PublicationPreparationServicePort,
} from '../ports/publication-preparation.port'
import type { SourceServicePort } from '../ports/source.port'
import type {
  AcquisitionJobHistoryEntry,
  PublicationEligibilityView,
  PublicationPreparationIssue,
  PublicationPreparationNeed,
  PublicationPreparationResult,
  PublicationPreparationSummary,
} from '../ports/public-types'
import {
  acquisitionInvalidState,
  acquisitionNotFound,
} from './errors'
import { canTransitionAcquisitionJob } from './job-lifecycle'

export type PublicationPreparationServiceDeps = {
  jobs: AcquisitionJobPort
  source: SourceServicePort
  canonicalRead: CanonicalReadPort
  eligibility: PublicationEligibilityPort
  now?: () => string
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
  eligibility: PublicationEligibilityView,
  chunkCount: number,
  issues: readonly PublicationPreparationIssue[],
): PublicationPreparationSummary {
  return {
    source_confirmed: eligibility.source_confirmed,
    document_confirmed: eligibility.document_confirmed,
    version_confirmed: eligibility.version_confirmed,
    chunks_confirmed: eligibility.chunks_confirmed,
    chunk_count: chunkCount,
    chain_intact: eligibility.chain_intact,
    eligible: eligibility.eligible,
    issues: issues.length,
  }
}

export function createPublicationPreparationService(
  deps: PublicationPreparationServiceDeps,
): PublicationPreparationServicePort {
  const now = deps.now ?? defaultNow

  async function requireJob(jobId: string): Promise<AcquisitionJobRecord> {
    const job = await deps.jobs.get(jobId)
    if (!job) return acquisitionNotFound('AcquisitionJob', jobId)
    return job
  }

  function buildPreparationResult(
    need: PublicationPreparationNeed,
    chain: CanonicalChainValidation,
    eligibility: PublicationEligibilityView,
    issues: readonly PublicationPreparationIssue[] = [],
    summary?: PublicationPreparationSummary,
  ): PublicationPreparationResult {
    const allIssues = [...chain.issues, ...issues]
    return {
      job_id: need.job_id,
      prepared: true,
      eligible: eligibility.eligible,
      source_id: chain.source_id,
      document_id: chain.document?.document_id ?? null,
      version_id: chain.version?.version_id ?? null,
      chunk_ids: chain.chunks.map((c) => c.chunk_id),
      eligibility: {
        ...eligibility,
        reasons: [...eligibility.reasons],
      },
      issues: allIssues.map((i) => ({ ...i })),
      summary:
        summary ?? summarize(eligibility, chain.chunks.length, allIssues),
      next_state: 'ready_for_publication',
      metadata: {
        wired: true,
        phase: 'PR-KA-06',
        status: 'publication-preparation-runtime',
        publication: false,
        publicationPreparation: true,
        search: false,
        intelligence: false,
        interpreted: false,
        embeddings: false,
        indexed: false,
      },
    }
  }

  function evaluateEligibility(
    chain: CanonicalChainValidation,
  ): PublicationEligibilityView {
    return deps.eligibility.evaluate({
      source_id: chain.source_id,
      source_confirmed: chain.source_confirmed,
      document: chain.document,
      version: chain.version,
      chunks: chain.chunks,
      chain_intact: chain.chain_intact,
      chain_issues: chain.issues,
    })
  }

  async function validateCanonicalChain(
    need: PublicationPreparationNeed,
  ): Promise<CanonicalChainValidation> {
    const job = await requireJob(need.job_id)
    const issues: PublicationPreparationIssue[] = []

    let source_confirmed = false
    let source_id = job.source_id
    try {
      const source = await deps.source.resolveSource(job.source_id)
      source_id = source.source_id
      source_confirmed = true
    } catch {
      issues.push({
        code: 'SOURCE_MISSING',
        message: `Source não resolvida: ${job.source_id}`,
        stage: 'source',
      })
    }

    let document = null
    if (need.document_id != null) {
      document = await deps.canonicalRead.getDocument(need.document_id)
      if (document == null) {
        issues.push({
          code: 'DOCUMENT_MISSING',
          message: `Document não encontrado: ${need.document_id}`,
          stage: 'document',
        })
      }
    } else if (source_confirmed) {
      const source = await deps.source.resolveSource(job.source_id)
      const workspaceId = source.scope.workspace_id
      if (workspaceId) {
        document = await deps.canonicalRead.findDocumentBySource(
          workspaceId,
          source.source_id,
        )
      }
      if (document == null) {
        issues.push({
          code: 'DOCUMENT_MISSING',
          message: 'Document não encontrado para a Source do Job',
          stage: 'document',
        })
      }
    } else {
      issues.push({
        code: 'DOCUMENT_MISSING',
        message: 'Document não encontrado para a Source do Job',
        stage: 'document',
      })
    }

    if (document != null && document.source_id !== source_id) {
      issues.push({
        code: 'DOCUMENT_SOURCE_MISMATCH',
        message: 'Document não pertence à Source do Job',
        stage: 'document',
      })
    }

    let version = null
    if (need.version_id != null) {
      version = await deps.canonicalRead.getVersion(need.version_id)
      if (version == null) {
        issues.push({
          code: 'VERSION_MISSING',
          message: `Version não encontrada: ${need.version_id}`,
          stage: 'version',
        })
      }
    } else if (document?.current_version_id) {
      version = await deps.canonicalRead.getVersion(document.current_version_id)
    } else if (document != null) {
      const versions = await deps.canonicalRead.listVersionsByDocument(
        document.document_id,
      )
      version = versions[versions.length - 1] ?? null
    }

    if (
      version == null &&
      need.version_id == null &&
      !issues.some((i) => i.code === 'VERSION_MISSING')
    ) {
      issues.push({
        code: 'VERSION_MISSING',
        message: 'Version não encontrada para o Document',
        stage: 'version',
      })
    } else if (
      version != null &&
      document != null &&
      version.document_id !== document.document_id
    ) {
      issues.push({
        code: 'VERSION_DOCUMENT_MISMATCH',
        message: 'Version não pertence ao Document',
        stage: 'version',
      })
    }

    const chunks =
      version != null
        ? await deps.canonicalRead.listChunksByVersion(version.version_id)
        : []

    if (chunks.length === 0) {
      issues.push({
        code: 'CHUNKS_MISSING',
        message: 'Nenhum Chunk encontrado para a Version',
        stage: 'chunk',
      })
    }

    const trails = []
    for (const chunk of chunks) {
      if (document == null || version == null) break
      const trail = await deps.canonicalRead.resolveTrail({
        chunk_id: chunk.chunk_id,
        version_id: version.version_id,
        document_id: document.document_id,
      })
      if (!trail || trail.source_id !== source_id) {
        issues.push({
          code: 'CANONICAL_CHAIN_BROKEN',
          message: `cadeia canônica quebrada para chunk ${chunk.chunk_id}`,
          stage: 'chain',
        })
      } else {
        trails.push(trail)
      }
    }

    const structuralIssues = issues.filter(
      (i) =>
        i.code === 'SOURCE_MISSING' ||
        i.code === 'DOCUMENT_MISSING' ||
        i.code === 'DOCUMENT_SOURCE_MISMATCH' ||
        i.code === 'VERSION_MISSING' ||
        i.code === 'VERSION_DOCUMENT_MISMATCH' ||
        i.code === 'CHUNKS_MISSING' ||
        i.code === 'CANONICAL_CHAIN_BROKEN',
    )

    const chain_intact =
      source_confirmed &&
      document != null &&
      version != null &&
      chunks.length > 0 &&
      trails.length === chunks.length &&
      structuralIssues.length === 0

    return {
      source_id,
      source_confirmed,
      document,
      version,
      chunks,
      trails,
      chain_intact,
      issues,
    }
  }

  return {
    validateCanonicalChain,
    evaluateEligibility,
    buildPreparationResult,

    async preparePublication(
      need: PublicationPreparationNeed,
    ): Promise<PublicationPreparationResult> {
      const job = await requireJob(need.job_id)
      if (job.state !== 'ready_for_publication_preparation') {
        return acquisitionInvalidState(
          'AcquisitionJob',
          need.job_id,
          'ready_for_publication_preparation',
          job.state,
        )
      }

      const chain = await validateCanonicalChain(need)
      const eligibility = evaluateEligibility(chain)
      const result = buildPreparationResult(need, chain, eligibility)

      if (!canTransitionAcquisitionJob(job.state, 'publication_prepared')) {
        return acquisitionInvalidState(
          'AcquisitionJob',
          need.job_id,
          'transição para publication_prepared',
          job.state,
        )
      }
      await deps.jobs.appendHistory(
        need.job_id,
        historyEntry('publication_prepared', now()),
      )

      if (
        !canTransitionAcquisitionJob(
          'publication_prepared',
          'ready_for_publication',
        )
      ) {
        return acquisitionInvalidState(
          'AcquisitionJob',
          need.job_id,
          'transição para ready_for_publication',
          'publication_prepared',
        )
      }
      await deps.jobs.appendHistory(
        need.job_id,
        historyEntry('ready_for_publication', now()),
      )

      return result
    },
  }
}
