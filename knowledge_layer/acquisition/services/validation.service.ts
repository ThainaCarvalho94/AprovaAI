/**
 * knowledge_layer/acquisition/services/validation.service — ValidationService.
 *
 * PR-KA-03: Validation Runtime estrutural.
 * Decide apenas se o conteúdo pode prosseguir.
 * Não modifica conteúdo. Não extrai. Não publica. Sem OCR / parsing / IA.
 */

import type { AcquisitionJobPort } from '../ports/acquisition-job.port'
import type { AcquisitionJobRecord } from '../ports/acquisition-job.port'
import type { SourceServicePort } from '../ports/source.port'
import type { ValidationPolicyPort } from '../ports/validation-policy.port'
import type { ValidationServicePort } from '../ports/validation.port'
import type {
  AcquisitionJobHistoryEntry,
  ValidationCheck,
  ValidationIssue,
  ValidationNeed,
  ValidationResult,
  ValidationSummary,
} from '../ports/public-types'
import {
  acquisitionInvalidState,
  acquisitionNotFound,
} from './errors'
import { canTransitionAcquisitionJob } from './job-lifecycle'

export type ValidationServiceDeps = {
  jobs: AcquisitionJobPort
  source: SourceServicePort
  policy: ValidationPolicyPort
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

function issue(
  check_id: ValidationIssue['check_id'],
  code: string,
  message: string,
): ValidationIssue {
  return { check_id, code, message }
}

function summarize(checks: readonly ValidationCheck[]): ValidationSummary {
  let passed = 0
  let failed = 0
  let placeholders = 0
  for (const c of checks) {
    if (c.outcome === 'passed') passed += 1
    else if (c.outcome === 'failed') failed += 1
    else placeholders += 1
  }
  return {
    total_checks: checks.length,
    passed,
    failed,
    placeholders,
  }
}

function issuesFrom(checks: readonly ValidationCheck[]): ValidationIssue[] {
  const out: ValidationIssue[] = []
  for (const c of checks) {
    if (c.outcome !== 'failed') continue
    out.push(
      issue(
        c.id,
        `VALIDATION_${c.id.toUpperCase()}`,
        c.message ?? `check ${c.id} failed`,
      ),
    )
  }
  return out
}

export function createValidationService(
  deps: ValidationServiceDeps,
): ValidationServicePort {
  const now = deps.now ?? defaultNow

  async function requireJob(jobId: string): Promise<AcquisitionJobRecord> {
    const job = await deps.jobs.get(jobId)
    if (!job) return acquisitionNotFound('AcquisitionJob', jobId)
    return job
  }

  async function checkSource(need: ValidationNeed): Promise<ValidationCheck> {
    const job = await requireJob(need.job_id)
    try {
      await deps.source.resolveSource(job.source_id)
      return {
        id: 'source_registered',
        outcome: 'passed',
        message: 'source registrada',
      }
    } catch {
      return {
        id: 'source_registered',
        outcome: 'failed',
        message: 'source não registrada',
      }
    }
  }

  async function checkChannel(need: ValidationNeed): Promise<ValidationCheck> {
    const job = await requireJob(need.job_id)
    if (deps.policy.isChannelAllowed(job.channel)) {
      return {
        id: 'channel_allowed',
        outcome: 'passed',
        message: `canal '${job.channel}' permitido`,
      }
    }
    return {
      id: 'channel_allowed',
      outcome: 'failed',
      message: `canal '${job.channel}' não permitido`,
    }
  }

  async function checkMetadata(need: ValidationNeed): Promise<ValidationCheck> {
    const job = await requireJob(need.job_id)
    if (!job.scope?.workspace_id) {
      return {
        id: 'metadata_required',
        outcome: 'failed',
        message: 'workspace_id obrigatório ausente',
      }
    }
    if (!job.source_id) {
      return {
        id: 'metadata_required',
        outcome: 'failed',
        message: 'source_id obrigatório ausente',
      }
    }
    if (!job.channel) {
      return {
        id: 'metadata_required',
        outcome: 'failed',
        message: 'channel obrigatório ausente',
      }
    }
    return {
      id: 'metadata_required',
      outcome: 'passed',
      message: 'metadata obrigatória presente',
    }
  }

  async function checkFormat(need: ValidationNeed): Promise<ValidationCheck> {
    const job = await requireJob(need.job_id)
    if (deps.policy.isFormatSupported(job.format_hint)) {
      return {
        id: 'format_supported',
        outcome: 'passed',
        message: `formato '${job.format_hint}' suportado`,
      }
    }
    return {
      id: 'format_supported',
      outcome: 'failed',
      message:
        job.format_hint == null || job.format_hint.trim() === ''
          ? 'format_hint ausente'
          : `formato '${job.format_hint}' não suportado`,
    }
  }

  async function checkAcquisitionAccepted(
    need: ValidationNeed,
  ): Promise<ValidationCheck> {
    const job = await requireJob(need.job_id)
    const accepted = job.history.some((h) => h.state === 'accepted')
    if (!accepted) {
      return {
        id: 'acquisition_accepted',
        outcome: 'failed',
        message: 'acquisition não aceita',
      }
    }
    if (job.state !== 'ready_for_validation') {
      return {
        id: 'acquisition_accepted',
        outcome: 'failed',
        message: `job em estado '${job.state}' — esperado ready_for_validation`,
      }
    }
    return {
      id: 'acquisition_accepted',
      outcome: 'passed',
      message: 'acquisition aceita e pronta para validação',
    }
  }

  function checkFileReferenced(need: ValidationNeed): ValidationCheck {
    if (need.file_ref != null && need.file_ref.trim() !== '') {
      return {
        id: 'file_referenced',
        outcome: 'passed',
        message: 'arquivo referenciado',
      }
    }
    return {
      id: 'file_referenced',
      outcome: 'failed',
      message: 'arquivo não referenciado',
    }
  }

  function checkChecksum(need: ValidationNeed): ValidationCheck {
    if (need.checksum != null && need.checksum.trim() !== '') {
      return {
        id: 'checksum_available',
        outcome: 'passed',
        message: 'checksum disponível',
      }
    }
    // Placeholder: ausência não falha a validação nesta PR.
    return {
      id: 'checksum_available',
      outcome: 'placeholder',
      message: 'checksum placeholder — verificação estrutural diferida',
    }
  }

  function checkSize(need: ValidationNeed): ValidationCheck {
    if (need.size_bytes == null) {
      return {
        id: 'size_allowed',
        outcome: 'placeholder',
        message: 'tamanho placeholder — declaração ausente',
      }
    }
    if (deps.policy.isSizeAllowed(need.size_bytes)) {
      return {
        id: 'size_allowed',
        outcome: 'passed',
        message: `tamanho ${need.size_bytes} permitido`,
      }
    }
    return {
      id: 'size_allowed',
      outcome: 'failed',
      message: `tamanho ${need.size_bytes} excede limite estrutural`,
    }
  }

  function buildValidationResult(
    need: ValidationNeed,
    checks: readonly ValidationCheck[],
  ): ValidationResult {
    const summary = summarize(checks)
    const issues = issuesFrom(checks)
    const accepted = summary.failed === 0
    const status = accepted ? 'passed' : 'failed'
    return {
      job_id: need.job_id,
      status,
      accepted,
      checks: checks.map((c) => ({ ...c })),
      issues,
      summary,
      next_state: accepted
        ? 'ready_for_normalization'
        : 'validation_failed',
      reasons: issues.map((i) => i.message),
      metadata: {
        wired: true,
        phase: 'PR-KA-06',
        status: 'publication-preparation-runtime',
        ocr: false,
        processing: false,
        normalization: true,
        publication: false,
      },
    }
  }

  return {
    async validateSource(need: ValidationNeed): Promise<ValidationCheck> {
      return checkSource(need)
    },

    async validateChannel(need: ValidationNeed): Promise<ValidationCheck> {
      return checkChannel(need)
    },

    async validateMetadata(need: ValidationNeed): Promise<ValidationCheck> {
      return checkMetadata(need)
    },

    async validateFormat(need: ValidationNeed): Promise<ValidationCheck> {
      return checkFormat(need)
    },

    buildValidationResult,

    async validate(need: ValidationNeed): Promise<ValidationResult> {
      const job = await requireJob(need.job_id)
      if (job.state !== 'ready_for_validation') {
        return acquisitionInvalidState(
          'AcquisitionJob',
          need.job_id,
          'ready_for_validation',
          job.state,
        )
      }

      const checks: ValidationCheck[] = [
        await checkSource(need),
        await checkAcquisitionAccepted(need),
        await checkChannel(need),
        await checkMetadata(need),
        await checkFormat(need),
        checkFileReferenced(need),
        checkChecksum(need),
        checkSize(need),
      ]

      const result = buildValidationResult(need, checks)

      if (!result.accepted) {
        if (!canTransitionAcquisitionJob(job.state, 'validation_failed')) {
          return acquisitionInvalidState(
            'AcquisitionJob',
            need.job_id,
            'transição para validation_failed',
            job.state,
          )
        }
        const reason =
          result.reasons[0] ?? 'validation_failed'
        await deps.jobs.appendHistory(
          need.job_id,
          historyEntry('validation_failed', now(), reason),
        )
        return result
      }

      if (!canTransitionAcquisitionJob(job.state, 'validation_passed')) {
        return acquisitionInvalidState(
          'AcquisitionJob',
          need.job_id,
          'transição para validation_passed',
          job.state,
        )
      }
      await deps.jobs.appendHistory(
        need.job_id,
        historyEntry('validation_passed', now()),
      )

      if (
        !canTransitionAcquisitionJob(
          'validation_passed',
          'ready_for_normalization',
        )
      ) {
        return acquisitionInvalidState(
          'AcquisitionJob',
          need.job_id,
          'transição para ready_for_normalization',
          'validation_passed',
        )
      }
      await deps.jobs.appendHistory(
        need.job_id,
        historyEntry('ready_for_normalization', now()),
      )

      return result
    },
  }
}
