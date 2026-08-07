/**
 * knowledge_layer/acquisition/services/normalization.service — NormalizationService.
 *
 * PR-KA-04: Normalization Runtime estrutural (hospedado em PR-KA-06).
 * Padroniza representação interna do conteúdo.
 * Nunca interpreta. Nunca extrai conhecimento.
 * Nunca materializa artefatos canônicos (handoff para Extraction).
 * Sem OCR / parsing semântico / embeddings / publication.
 */

import type { AcquisitionJobPort } from '../ports/acquisition-job.port'
import type { AcquisitionJobRecord } from '../ports/acquisition-job.port'
import type { NormalizationPolicyPort } from '../ports/normalization-policy.port'
import type { NormalizationServicePort } from '../ports/normalization.port'
import type {
  AcquisitionJobHistoryEntry,
  NormalizationIssue,
  NormalizationNeed,
  NormalizationResult,
  NormalizationRule,
  NormalizationSummary,
  NormalizedDescriptor,
} from '../ports/public-types'
import {
  acquisitionInvalidState,
  acquisitionNotFound,
} from './errors'
import { canTransitionAcquisitionJob } from './job-lifecycle'

export type NormalizationServiceDeps = {
  jobs: AcquisitionJobPort
  policy: NormalizationPolicyPort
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

function summarize(rules: readonly NormalizationRule[]): NormalizationSummary {
  let applied = 0
  let placeholders = 0
  for (const r of rules) {
    if (r.applied) applied += 1
    if (r.placeholder) placeholders += 1
  }
  return {
    total_rules: rules.length,
    applied,
    placeholders,
    issues: 0,
  }
}

function issuesFrom(rules: readonly NormalizationRule[]): NormalizationIssue[] {
  const out: NormalizationIssue[] = []
  for (const r of rules) {
    if (!r.placeholder) continue
    out.push({
      rule_id: r.id,
      code: `NORMALIZATION_${r.id.toUpperCase()}`,
      message: r.message ?? `regra ${r.id} placeholder`,
    })
  }
  return out
}

export function createNormalizationService(
  deps: NormalizationServiceDeps,
): NormalizationServicePort {
  const now = deps.now ?? defaultNow

  async function requireJob(jobId: string): Promise<AcquisitionJobRecord> {
    const job = await deps.jobs.get(jobId)
    if (!job) return acquisitionNotFound('AcquisitionJob', jobId)
    return job
  }

  function buildDescriptor(
    need: NormalizationNeed,
    formatHint: string | null,
  ): NormalizedDescriptor {
    const extension = deps.policy.canonicalizeExtension(
      need.filename,
      formatHint,
    )
    const filename = deps.policy.canonicalizeFilename(
      need.filename,
      extension,
    )
    const mime = deps.policy.canonicalizeMime(
      need.mime_hint,
      formatHint,
      extension,
    )
    const encoding = deps.policy.canonicalizeEncoding(need.encoding_hint)
    const language = deps.policy.canonicalizeLanguage(need.language_hint)
    const format = deps.policy.canonicalizeFormat(formatHint, extension)
    return { filename, extension, mime, encoding, language, format }
  }

  function buildNormalizationResult(
    need: NormalizationNeed,
    rules: readonly NormalizationRule[],
    descriptor: NormalizedDescriptor,
  ): NormalizationResult {
    const issues = issuesFrom(rules)
    const summary = {
      ...summarize(rules),
      issues: issues.length,
    }
    return {
      job_id: need.job_id,
      normalized: true,
      descriptor: { ...descriptor },
      rules: rules.map((r) => ({ ...r })),
      issues,
      summary,
      next_state: 'ready_for_extraction',
      metadata: {
        wired: true,
        phase: 'PR-KA-06',
        status: 'publication-preparation-runtime',
        ocr: false,
        processing: false,
        extraction: true,
        publication: false,
        interpreted: false,
        chunking: false,
      },
    }
  }

  return {
    async normalizeMetadata(need: NormalizationNeed): Promise<NormalizationRule> {
      const job = await requireJob(need.job_id)
      const extension = deps.policy.canonicalizeExtension(
        need.filename,
        job.format_hint,
      )
      const format = deps.policy.canonicalizeFormat(job.format_hint, extension)
      const language = deps.policy.canonicalizeLanguage(need.language_hint)
      const languageIsPlaceholder =
        need.language_hint == null || need.language_hint.trim() === ''
      return {
        id: 'metadata_canonical',
        applied: true,
        placeholder: languageIsPlaceholder,
        input: job.format_hint,
        output: format,
        message: languageIsPlaceholder
          ? `metadata canônica; idioma placeholder '${language}'`
          : `metadata canônica; formato '${format}'`,
      }
    },

    async normalizeMime(need: NormalizationNeed): Promise<NormalizationRule> {
      const job = await requireJob(need.job_id)
      const extension = deps.policy.canonicalizeExtension(
        need.filename,
        job.format_hint,
      )
      const mime = deps.policy.canonicalizeMime(
        need.mime_hint,
        job.format_hint,
        extension,
      )
      return {
        id: 'mime_canonical',
        applied: true,
        placeholder: false,
        input: need.mime_hint ?? job.format_hint,
        output: mime,
        message: `MIME canônico '${mime}'`,
      }
    },

    async normalizeEncoding(
      need: NormalizationNeed,
    ): Promise<NormalizationRule> {
      await requireJob(need.job_id)
      const encoding = deps.policy.canonicalizeEncoding(need.encoding_hint)
      const wasDefault =
        need.encoding_hint == null || need.encoding_hint.trim() === ''
      return {
        id: 'encoding_canonical',
        applied: true,
        placeholder: wasDefault,
        input: need.encoding_hint,
        output: encoding,
        message: wasDefault
          ? `encoding padrão estrutural '${encoding}'`
          : `encoding canônico '${encoding}'`,
      }
    },

    async normalizeFilename(
      need: NormalizationNeed,
    ): Promise<NormalizationRule> {
      const job = await requireJob(need.job_id)
      const extension = deps.policy.canonicalizeExtension(
        need.filename,
        job.format_hint,
      )
      const filename = deps.policy.canonicalizeFilename(
        need.filename,
        extension,
      )
      return {
        id: 'filename_canonical',
        applied: true,
        placeholder: false,
        input: need.filename,
        output: filename,
        message: `filename canônico '${filename}' (ext '${extension}')`,
      }
    },

    buildNormalizationResult,

    async normalize(need: NormalizationNeed): Promise<NormalizationResult> {
      const job = await requireJob(need.job_id)
      if (job.state !== 'ready_for_normalization') {
        return acquisitionInvalidState(
          'AcquisitionJob',
          need.job_id,
          'ready_for_normalization',
          job.state,
        )
      }

      const extension = deps.policy.canonicalizeExtension(
        need.filename,
        job.format_hint,
      )
      const descriptor = buildDescriptor(need, job.format_hint)

      const filenameRule: NormalizationRule = {
        id: 'filename_canonical',
        applied: true,
        placeholder: false,
        input: need.filename,
        output: descriptor.filename,
        message: `filename canônico '${descriptor.filename}'`,
      }
      const extensionRule: NormalizationRule = {
        id: 'extension_canonical',
        applied: true,
        placeholder: false,
        input: need.filename ?? job.format_hint,
        output: extension,
        message: `extensão canônica '${extension}'`,
      }
      const mimeRule: NormalizationRule = {
        id: 'mime_canonical',
        applied: true,
        placeholder: false,
        input: need.mime_hint ?? job.format_hint,
        output: descriptor.mime,
        message: `MIME canônico '${descriptor.mime}'`,
      }
      const encodingWasDefault =
        need.encoding_hint == null || need.encoding_hint.trim() === ''
      const encodingRule: NormalizationRule = {
        id: 'encoding_canonical',
        applied: true,
        placeholder: encodingWasDefault,
        input: need.encoding_hint,
        output: descriptor.encoding,
        message: encodingWasDefault
          ? `encoding padrão estrutural '${descriptor.encoding}'`
          : `encoding canônico '${descriptor.encoding}'`,
      }
      const languageWasPlaceholder =
        need.language_hint == null || need.language_hint.trim() === ''
      const languageRule: NormalizationRule = {
        id: 'language_placeholder',
        applied: true,
        placeholder: true,
        input: need.language_hint,
        output: descriptor.language,
        message: languageWasPlaceholder
          ? `idioma placeholder '${descriptor.language}' — detecção diferida`
          : `idioma declarado '${descriptor.language}' (sem detecção de conteúdo)`,
      }
      const metadataRule: NormalizationRule = {
        id: 'metadata_canonical',
        applied: true,
        placeholder: false,
        input: job.format_hint,
        output: descriptor.format,
        message: `metadata canônica; formato '${descriptor.format}'`,
      }

      const rules: NormalizationRule[] = [
        metadataRule,
        mimeRule,
        encodingRule,
        filenameRule,
        extensionRule,
        languageRule,
      ]

      const result = buildNormalizationResult(need, rules, descriptor)

      if (!canTransitionAcquisitionJob(job.state, 'normalized')) {
        return acquisitionInvalidState(
          'AcquisitionJob',
          need.job_id,
          'transição para normalized',
          job.state,
        )
      }
      await deps.jobs.appendHistory(
        need.job_id,
        historyEntry('normalized', now()),
      )

      if (
        !canTransitionAcquisitionJob('normalized', 'ready_for_extraction')
      ) {
        return acquisitionInvalidState(
          'AcquisitionJob',
          need.job_id,
          'transição para ready_for_extraction',
          'normalized',
        )
      }
      await deps.jobs.appendHistory(
        need.job_id,
        historyEntry('ready_for_extraction', now()),
      )

      return result
    },
  }
}
