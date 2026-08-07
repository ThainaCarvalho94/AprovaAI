/**
 * knowledge_layer/processing/failure-semantics — falhas do pipeline (PR-KL-04).
 *
 * Oráculo: KL-04.1 §11 · invariantes PR-KL-03 (Freeze).
 *
 * Regras:
 * - Falha interrompe o pipeline.
 * - Version nunca fica ready parcialmente (falha antes do Freeze ⇒ não ready).
 * - Publication nunca ocorre em caso de falha.
 */

import { isVersionReady } from '../core'
import type { KlPublicationStateVersion } from '../types/persistence'
import { KlIngestionError } from './ingestion-errors'
import {
  markJobFailed,
  type KlIngestionJobSnapshot,
} from './ingestion-job.aggregate'
import {
  KL_FREEZE_STAGE,
  type KlPipelineStage,
  stageIndex,
} from './pipeline-stages'

export type KlFailureContext = {
  job: KlIngestionJobSnapshot
  reason: string
  failed_at_stage: KlPipelineStage | null
}

export type KlFailureOutcome = {
  job: KlIngestionJobSnapshot
  pipeline_interrupted: true
  version_ready: false | true
  publication_eligible: false
  publication_occurred: false
}

/**
 * Falha antes do Freeze: Version não pode estar ready.
 * (Princípio de não-publicação parcial — KL-04.1 §11.)
 */
export function assertNoPartialReadyOnFailure(
  versionState: KlPublicationStateVersion,
  failedAt: KlPipelineStage | null,
): void {
  const freezeIdx = stageIndex(KL_FREEZE_STAGE)
  const failedIdx = failedAt ? stageIndex(failedAt) : -1
  const beforeFreeze = failedIdx < 0 || failedIdx < freezeIdx
  if (beforeFreeze && isVersionReady(versionState)) {
    throw new KlIngestionError(
      'VERSION_PARTIAL_READY',
      'Falha antes do Freeze não pode deixar Version ready',
    )
  }
}

/** Publication é impossível quando o Job falhou. */
export function assertNoPublicationOnFailure(
  job: KlIngestionJobSnapshot,
): void {
  if (job.job_state === 'failed' && job.publication_eligible) {
    throw new KlIngestionError(
      'PIPELINE_INTERRUPTED',
      'Publication nunca ocorre quando o Ingestion Job falhou',
    )
  }
}

/**
 * Interrompe o pipeline: Job → failed, publication_eligible = false.
 * Não promove Version a ready se a falha foi antes do Freeze.
 */
export function interruptPipelineOnFailure(
  ctx: KlFailureContext,
): KlFailureOutcome {
  assertNoPartialReadyOnFailure(
    ctx.job.version_publication_state,
    ctx.failed_at_stage,
  )

  const failed = markJobFailed(ctx.job, ctx.reason)
  assertNoPublicationOnFailure(failed)

  const freezeIdx = stageIndex(KL_FREEZE_STAGE)
  const failedIdx = ctx.failed_at_stage
    ? stageIndex(ctx.failed_at_stage)
    : -1
  const beforeFreeze = failedIdx < 0 || failedIdx < freezeIdx

  if (beforeFreeze && isVersionReady(failed.version_publication_state)) {
    throw new KlIngestionError(
      'VERSION_PARTIAL_READY',
      'Version nunca fica ready parcialmente após falha de preparação',
    )
  }

  return {
    job: failed,
    pipeline_interrupted: true,
    version_ready: isVersionReady(failed.version_publication_state),
    publication_eligible: false,
    publication_occurred: false,
  }
}

/**
 * Predicado: após falha, superfície de publicação permanece fechada.
 */
export function mayPublishAfterFailure(job: KlIngestionJobSnapshot): false {
  if (job.job_state === 'failed') return false
  return false
}

export const KL_FAILURE_SEMANTICS = {
  interruptOnFailure: true as const,
  noPartialReady: true as const,
  noPublicationOnFailure: true as const,
  phase: 'PR-KL-04' as const,
} as const
