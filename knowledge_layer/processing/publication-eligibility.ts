/**
 * knowledge_layer/processing/publication-eligibility — Publication Eligibility (PR-KL-05).
 *
 * Determina se uma Version está apta para publicação futura.
 * NÃO publica conhecimento. NÃO altera publication_state, current_version,
 * Search, Retrieval nem Derived Artifacts.
 *
 * Cadeia preservada:
 *   Freeze → Cutover → Publication Eligibility → Publication (futura) → Consumers
 *
 * Oráculo: KL-04.4 · Pub1–Pub12 · I1–I15 · P-Avail-2.
 * Publication Record permanece opcional (extensão KL-09).
 */

import {
  assertAssetNotOnSurface,
  isAssetAllowedOnSurface,
  isVersionReady,
  type KlDocumentSnapshot,
  type KlVersionSnapshot,
} from '../core'
import type { KlIngestionJobState } from '../types/persistence'
import type { KlIngestionJobSnapshot } from './ingestion-job.aggregate'
import {
  KL_FREEZE_STAGE,
  type KlPipelineStage,
} from './pipeline-stages'

export type KlPublicationEligibilityErrorCode =
  | 'PUBLICATION_BEFORE_FREEZE'
  | 'ELIGIBILITY_CONTEXT_MISMATCH'
  | 'PUBLICATION_RECORD_FORBIDDEN'
  | 'PUBLICATION_RUNTIME_FORBIDDEN'

export class KlPublicationEligibilityError extends Error {
  readonly code: KlPublicationEligibilityErrorCode

  constructor(code: KlPublicationEligibilityErrorCode, message: string) {
    super(message)
    this.name = 'KlPublicationEligibilityError'
    this.code = code
  }
}

/** Motivos de inelegibilidade (qualquer um ⇒ publicationEligible = false). */
export type KlPublicationIneligibilityReason =
  | 'VERSION_NOT_FROZEN'
  | 'PIPELINE_NOT_SUCCEEDED'
  | 'INTEGRITY_NOT_VALIDATED'
  | 'PENDING_FAILURE'
  | 'CURRENT_VERSION_INCONSISTENT'
  | 'DOCUMENT_NOT_CONSUMABLE'
  | 'VERSION_JOB_MISMATCH'

/**
 * Contexto mínimo para avaliar elegibilidade — só invariantes já materializados.
 * Sem Search, sem consumers, sem Publication Record.
 */
export type KlPublicationEligibilityContext = {
  version: Pick<
    KlVersionSnapshot,
    'version_id' | 'document_id' | 'publication_state'
  >
  document: Pick<
    KlDocumentSnapshot,
    | 'document_id'
    | 'current_version_id'
    | 'publication_state'
    | 'deleted_at'
    | 'scope'
  >
  job: Pick<
    KlIngestionJobSnapshot,
    | 'job_state'
    | 'freeze_completed'
    | 'completed_stages'
    | 'failure_reason'
    | 'version_id'
    | 'document_id'
  >
  /**
   * Integridade canônica aprovada.
   * Se omitido, deriva de `completed_stages` ⊇ integrity_validation.
   */
  integrity_validated?: boolean
}

/**
 * Decisão de elegibilidade — nunca constitui publicação.
 * `published` é sempre false nesta PR (sem Publication Runtime).
 */
export type KlPublicationEligibilityDecision = {
  version_id: string
  document_id: string
  publicationEligible: boolean
  reasons: readonly KlPublicationIneligibilityReason[]
  /** Ortogonal a elegibilidade: Publication Runtime ainda não existe. */
  published: false
  /**
   * Extensão KL-09 — Publication Record opcional.
   * Sempre null nesta PR; não constitui publicação (Pub12 / I10).
   */
  publication_record_id: null
}

/** Extensão reservada — Publication Record (KL-09). Não implementar nesta PR. */
export const KL_PUBLICATION_RECORD_EXTENSION = {
  status: 'optional-deferred' as const,
  phase: 'KL-09' as const,
  implemented: false as const,
  /** Record audita; nunca autoriza sozinho (Pub12). */
  constitutesPublication: false as const,
  schema: null,
} as const

export const KL_PUBLICATION_ELIGIBILITY = {
  role: 'availability-policy' as const,
  phase: 'PR-KL-05' as const,
  publishes: false as const,
  mutatesVersion: false as const,
  mutatesCurrentVersion: false as const,
  createsPublicationRecord: false as const,
  exposesAsset: false as const,
  orthogonalTo: ['freeze', 'cutover'] as const,
  chain: [
    'freeze',
    'cutover',
    'publication-eligibility',
    'publication',
    'consumers',
  ] as const,
  recordExtension: KL_PUBLICATION_RECORD_EXTENSION,
} as const

function hasStage(
  stages: readonly KlPipelineStage[],
  stage: KlPipelineStage,
): boolean {
  return stages.includes(stage)
}

function resolveIntegrityValidated(
  ctx: KlPublicationEligibilityContext,
): boolean {
  if (typeof ctx.integrity_validated === 'boolean') {
    return ctx.integrity_validated
  }
  return hasStage(ctx.job.completed_stages, 'integrity_validation')
}

/**
 * Pipeline de preparação OK para elegibilidade:
 * - Job succeeded, ou
 * - Job ainda processing mas Freeze + Cutover + derivados estruturais concluídos
 *   (etapa publication ocorre antes de job_close / succeeded).
 */
function isPipelinePreparationSucceeded(
  job: KlPublicationEligibilityContext['job'],
): boolean {
  if (job.job_state === 'failed') return false
  if (job.job_state === 'succeeded') return true
  if (job.job_state !== 'processing' && job.job_state !== 'started') {
    return false
  }
  return (
    job.freeze_completed &&
    hasStage(job.completed_stages, KL_FREEZE_STAGE) &&
    hasStage(job.completed_stages, 'cutover') &&
    hasStage(job.completed_stages, 'derived_artifacts')
  )
}

function isCurrentVersionConsistent(
  ctx: KlPublicationEligibilityContext,
): boolean {
  if (ctx.document.document_id !== ctx.version.document_id) return false
  if (ctx.job.document_id !== ctx.document.document_id) return false
  if (ctx.job.version_id !== ctx.version.version_id) return false
  // Cutover estrutural ou ponteiro current alinhado à Version candidata.
  const cutoverDone = hasStage(ctx.job.completed_stages, 'cutover')
  const pointerMatches =
    ctx.document.current_version_id === ctx.version.version_id
  return cutoverDone && pointerMatches
}

function isDocumentConsumable(
  document: KlPublicationEligibilityContext['document'],
): boolean {
  if (document.deleted_at !== null) return false
  if (document.publication_state === 'deleted') return false
  if (document.publication_state === 'deprecated') return false
  return true
}

/**
 * Avalia elegibilidade exclusivamente contra invariantes arquiteturais.
 * Não publica. Não muta Version / Document / Aggregates.
 */
export function evaluatePublicationEligibility(
  ctx: KlPublicationEligibilityContext,
): KlPublicationEligibilityDecision {
  const reasons: KlPublicationIneligibilityReason[] = []

  if (ctx.job.version_id !== ctx.version.version_id) {
    reasons.push('VERSION_JOB_MISMATCH')
  }
  if (ctx.job.document_id !== ctx.document.document_id) {
    reasons.push('VERSION_JOB_MISMATCH')
  }

  const frozen =
    ctx.job.freeze_completed && isVersionReady(ctx.version.publication_state)
  if (!frozen) {
    reasons.push('VERSION_NOT_FROZEN')
  }

  if (!resolveIntegrityValidated(ctx)) {
    reasons.push('INTEGRITY_NOT_VALIDATED')
  }

  if (
    ctx.job.job_state === 'failed' ||
    ctx.job.failure_reason !== null
  ) {
    reasons.push('PENDING_FAILURE')
  }

  if (!isPipelinePreparationSucceeded(ctx.job)) {
    reasons.push('PIPELINE_NOT_SUCCEEDED')
  }

  if (!isCurrentVersionConsistent(ctx)) {
    reasons.push('CURRENT_VERSION_INCONSISTENT')
  }

  if (!isDocumentConsumable(ctx.document)) {
    reasons.push('DOCUMENT_NOT_CONSUMABLE')
  }

  const unique = [...new Set(reasons)]

  return {
    version_id: ctx.version.version_id,
    document_id: ctx.document.document_id,
    publicationEligible: unique.length === 0,
    reasons: unique,
    published: false,
    publication_record_id: null,
  }
}

export function isPublicationEligible(
  decisionOrCtx:
    | KlPublicationEligibilityDecision
    | KlPublicationEligibilityContext,
): boolean {
  if ('publicationEligible' in decisionOrCtx) {
    return decisionOrCtx.publicationEligible === true
  }
  return evaluatePublicationEligibility(decisionOrCtx).publicationEligible
}

/**
 * Marca elegibilidade no Job operacional.
 * NÃO altera Version.publication_state, Document.current_version_id,
 * nem cria Publication Record.
 */
export function markPublicationEligibility(
  job: KlIngestionJobSnapshot,
  decision: KlPublicationEligibilityDecision,
): KlIngestionJobSnapshot {
  if (job.version_id !== decision.version_id) {
    throw new KlPublicationEligibilityError(
      'ELIGIBILITY_CONTEXT_MISMATCH',
      `markPublicationEligibility: version_id diverge (job=${job.version_id}, decision=${decision.version_id})`,
    )
  }
  if (job.document_id !== decision.document_id) {
    throw new KlPublicationEligibilityError(
      'ELIGIBILITY_CONTEXT_MISMATCH',
      `markPublicationEligibility: document_id diverge (job=${job.document_id}, decision=${decision.document_id})`,
    )
  }
  if (decision.publicationEligible && !job.freeze_completed) {
    throw new KlPublicationEligibilityError(
      'PUBLICATION_BEFORE_FREEZE',
      'Publication eligibility impossível antes do Freeze',
    )
  }
  if (decision.published !== false) {
    throw new KlPublicationEligibilityError(
      'PUBLICATION_RUNTIME_FORBIDDEN',
      'Publication Eligibility não publica — published deve ser false',
    )
  }
  if (decision.publication_record_id !== null) {
    throw new KlPublicationEligibilityError(
      'PUBLICATION_RECORD_FORBIDDEN',
      'Publication Record não implementado nesta PR (KL-09)',
    )
  }

  return {
    ...job,
    publication_eligible: decision.publicationEligible,
  }
}

/**
 * Constrói contexto a partir do Job + snapshots canônicos.
 * Usado pelo orchestrator e por testes de invariante.
 */
export function buildPublicationEligibilityContext(input: {
  job: KlIngestionJobSnapshot
  version: Pick<
    KlVersionSnapshot,
    'version_id' | 'document_id' | 'publication_state'
  >
  document: Pick<
    KlDocumentSnapshot,
    | 'document_id'
    | 'current_version_id'
    | 'publication_state'
    | 'deleted_at'
    | 'scope'
  >
  integrity_validated?: boolean
}): KlPublicationEligibilityContext {
  return {
    job: {
      job_state: input.job.job_state,
      freeze_completed: input.job.freeze_completed,
      completed_stages: input.job.completed_stages,
      failure_reason: input.job.failure_reason,
      version_id: input.job.version_id,
      document_id: input.job.document_id,
    },
    version: input.version,
    document: input.document,
    integrity_validated: input.integrity_validated,
  }
}

/**
 * Proxy estrutural: deriva Version/Document mínimos do Job quando o pipeline
 * estrutural já registrou Freeze + Cutover (placeholders PR-KL-04).
 * Cutover estrutural ⇒ current_version_id alinhado à Version do Job.
 */
export function buildStructuralEligibilityContext(
  job: KlIngestionJobSnapshot,
): KlPublicationEligibilityContext {
  const versionState = job.version_publication_state
  return {
    job: {
      job_state: job.job_state,
      freeze_completed: job.freeze_completed,
      completed_stages: job.completed_stages,
      failure_reason: job.failure_reason,
      version_id: job.version_id,
      document_id: job.document_id,
    },
    version: {
      version_id: job.version_id,
      document_id: job.document_id,
      publication_state: versionState,
    },
    document: {
      document_id: job.document_id,
      current_version_id: hasStage(job.completed_stages, 'cutover')
        ? job.version_id
        : null,
      publication_state: versionState === 'ready' ? 'ready' : 'processing',
      deleted_at: null,
      scope: 'structural',
    },
  }
}

/** Asset nunca é elegível à superfície — mesmo com Version elegível. */
export function isAssetPublicationEligible(): false {
  return isAssetAllowedOnSurface()
}

export function assertAssetNotPublicationEligible(context: string): never {
  return assertAssetNotOnSurface(`publication-eligibility:${context}`)
}

/** Predicado de orquestração: Job ainda pode ser marcado elegível. */
export function canMarkEligibility(jobState: KlIngestionJobState): boolean {
  return jobState === 'processing' || jobState === 'succeeded'
}
