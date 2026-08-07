/**
 * Ingestion Job — aggregate operacional de orquestração (PR-KL-04).
 *
 * Não é Aggregate Root canônico (Document/Version). Materializa uma execução
 * do pipeline sobre Source/Document/Version (KL-04.1 §4).
 *
 * Estados oficiais (persistência + KL-04.1):
 *   started → processing → succeeded | failed
 *
 * Sem OCR, embeddings, Search, Publication Runtime ou consumers.
 */

import type {
  KlIngestionJobRow,
  KlIngestionJobState,
  KlPublicationStateVersion,
} from '../types/persistence'
import { KlIngestionError } from './ingestion-errors'
import {
  KL_PIPELINE_STAGES,
  type KlPipelineStage,
  stageIndex,
} from './pipeline-stages'

/** Transições legais do Job (máquina de estados oficial). */
export const KL_INGESTION_JOB_STATE_TRANSITIONS: Readonly<
  Record<KlIngestionJobState, readonly KlIngestionJobState[]>
> = {
  started: ['processing', 'failed'],
  processing: ['succeeded', 'failed'],
  succeeded: [],
  failed: [],
} as const

export type KlIngestionJobSnapshot = Pick<
  KlIngestionJobRow,
  | 'ingestion_job_id'
  | 'version_id'
  | 'document_id'
  | 'source_id'
  | 'asset_id'
  | 'job_state'
  | 'failure_reason'
  | 'correlation_id'
  | 'started_at'
  | 'finished_at'
> & {
  /** Progresso estrutural do pipeline (não coluna física obrigatória nesta PR). */
  current_stage: KlPipelineStage | null
  /** Etapas concluídas em ordem (auditoria de progresso). */
  completed_stages: readonly KlPipelineStage[]
  /** Freeze canônico concluído nesta execução. */
  freeze_completed: boolean
  /**
   * Elegibilidade de publicação (PR-KL-05).
   * true somente após avaliação de invariantes na etapa publication.
   * Nunca significa “publicado” — Publication Runtime é futuro.
   */
  publication_eligible: boolean
  /** Publication State observado da Version sob o Job (para invariantes). */
  version_publication_state: KlPublicationStateVersion
}

export type KlCreateIngestionJobInput = {
  ingestion_job_id: string
  version_id: string
  document_id: string
  source_id: string
  asset_id?: string | null
  correlation_id?: string | null
  started_at?: string
  /** Estado observado da Version no início (nunca ready parcialmente). */
  version_publication_state?: KlPublicationStateVersion
}

export function canTransitionJob(
  from: KlIngestionJobState,
  to: KlIngestionJobState,
): boolean {
  return KL_INGESTION_JOB_STATE_TRANSITIONS[from].includes(to)
}

export function assertJobTransition(
  from: KlIngestionJobState,
  to: KlIngestionJobState,
): void {
  if (!canTransitionJob(from, to)) {
    throw new KlIngestionError(
      'JOB_TRANSITION_FORBIDDEN',
      `Transição de Ingestion Job proibida: ${from} → ${to}`,
    )
  }
  if (from === 'failed' && to === 'succeeded') {
    throw new KlIngestionError(
      'JOB_TRANSITION_FORBIDDEN',
      'failed → succeeded sem novo ciclo de processamento é proibido',
    )
  }
}

export function isJobTerminal(state: KlIngestionJobState): boolean {
  return state === 'succeeded' || state === 'failed'
}

export function assertJobNotTerminal(job: KlIngestionJobSnapshot): void {
  if (isJobTerminal(job.job_state)) {
    throw new KlIngestionError(
      'JOB_TERMINAL',
      `Ingestion Job ${job.ingestion_job_id} já está terminal (${job.job_state})`,
    )
  }
}

/**
 * Abre Job em `started` — etapa 2 (Registro) do pipeline.
 * Não libera consumo. Não congela Version.
 */
export function createIngestionJob(
  input: KlCreateIngestionJobInput,
): KlIngestionJobSnapshot {
  const versionState = input.version_publication_state ?? 'draft'
  if (versionState === 'ready') {
    throw new KlIngestionError(
      'VERSION_PARTIAL_READY',
      'Ingestion Job estrutural não abre sobre Version já ready (republicação = nova Version)',
    )
  }
  return {
    ingestion_job_id: input.ingestion_job_id,
    version_id: input.version_id,
    document_id: input.document_id,
    source_id: input.source_id,
    asset_id: input.asset_id ?? null,
    job_state: 'started',
    failure_reason: null,
    correlation_id: input.correlation_id ?? null,
    started_at: input.started_at ?? new Date(0).toISOString(),
    finished_at: null,
    current_stage: null,
    completed_stages: [],
    freeze_completed: false,
    publication_eligible: false,
    version_publication_state: versionState,
  }
}

/** started → processing (pipeline em curso). */
export function markJobProcessing(
  job: KlIngestionJobSnapshot,
): KlIngestionJobSnapshot {
  assertJobTransition(job.job_state, 'processing')
  return { ...job, job_state: 'processing' }
}

/**
 * processing → succeeded.
 * Exige Freeze concluído e etapa job_close entre as concluídas.
 */
export function markJobSucceeded(
  job: KlIngestionJobSnapshot,
): KlIngestionJobSnapshot {
  assertJobTransition(job.job_state, 'succeeded')
  if (!job.freeze_completed) {
    throw new KlIngestionError(
      'PUBLICATION_BEFORE_FREEZE',
      'Job não pode succeeded sem Freeze concluído',
    )
  }
  if (!job.completed_stages.includes('job_close')) {
    throw new KlIngestionError(
      'STAGE_ORDER_VIOLATION',
      'Job succeeded exige etapa job_close concluída',
    )
  }
  return {
    ...job,
    job_state: 'succeeded',
    finished_at: job.finished_at ?? new Date(0).toISOString(),
    failure_reason: null,
  }
}

/**
 * started|processing → failed.
 * Interrompe pipeline; nunca concede publication_eligible.
 */
export function markJobFailed(
  job: KlIngestionJobSnapshot,
  reason: string,
): KlIngestionJobSnapshot {
  assertJobTransition(job.job_state, 'failed')
  return {
    ...job,
    job_state: 'failed',
    failure_reason: reason,
    finished_at: job.finished_at ?? new Date(0).toISOString(),
    publication_eligible: false,
  }
}

/** Registra progresso de etapa já validada pelo orchestrator. */
export function recordStageProgress(
  job: KlIngestionJobSnapshot,
  stage: KlPipelineStage,
  effects?: {
    freeze_completed?: boolean
    version_publication_state?: KlPublicationStateVersion
    publication_eligible?: boolean
  },
): KlIngestionJobSnapshot {
  assertJobNotTerminal(job)
  if (job.completed_stages.includes(stage)) {
    throw new KlIngestionError(
      'STAGE_ORDER_VIOLATION',
      `Etapa ${stage} já concluída no Job ${job.ingestion_job_id}`,
    )
  }
  const completed = [...job.completed_stages, stage]
  return {
    ...job,
    current_stage: stage,
    completed_stages: completed,
    freeze_completed: effects?.freeze_completed ?? job.freeze_completed,
    version_publication_state:
      effects?.version_publication_state ?? job.version_publication_state,
    publication_eligible:
      effects?.publication_eligible ?? job.publication_eligible,
  }
}

/** Projetor mínimo → linha física kl_processing.ingestion_job. */
export function toIngestionJobRow(
  job: KlIngestionJobSnapshot,
  timestamps?: { created_at?: string; updated_at?: string },
): KlIngestionJobRow {
  const ts = timestamps?.created_at ?? job.started_at
  return {
    ingestion_job_id: job.ingestion_job_id,
    version_id: job.version_id,
    document_id: job.document_id,
    source_id: job.source_id,
    asset_id: job.asset_id,
    job_state: job.job_state,
    failure_reason: job.failure_reason,
    correlation_id: job.correlation_id,
    started_at: job.started_at,
    finished_at: job.finished_at,
    created_at: ts,
    updated_at: timestamps?.updated_at ?? ts,
  }
}

export function hasCompletedThrough(
  job: KlIngestionJobSnapshot,
  stage: KlPipelineStage,
): boolean {
  const target = stageIndex(stage)
  if (target < 0) return false
  for (let i = 0; i <= target; i++) {
    if (!job.completed_stages.includes(KL_PIPELINE_STAGES[i]!)) return false
  }
  return true
}

export const KL_INGESTION_JOB_AGGREGATE = {
  kind: 'operational-process' as const,
  root: 'ingestion_job' as const,
  canonical: false as const,
  states: ['started', 'processing', 'succeeded', 'failed'] as const,
  phase: 'PR-KL-04' as const,
} as const
