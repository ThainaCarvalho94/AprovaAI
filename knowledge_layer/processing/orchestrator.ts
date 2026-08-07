/**
 * knowledge_layer/processing/orchestrator — orquestração estrutural do Job (PR-KL-04/05).
 *
 * Responsabilidades:
 * - validar transições de Job e de etapas;
 * - registrar progresso;
 * - impedir saltos inválidos;
 * - respeitar invariantes PR-KL-03 (Freeze antes de cutover/derivados/publication);
 * - avaliar Publication Eligibility (PR-KL-05) sem Publication Runtime.
 *
 * Nenhum processamento real (OCR / IA / embedding). Sem consumers. Sem API pública.
 */

import { KlIngestionError } from './ingestion-errors'
import {
  assertJobNotTerminal,
  createIngestionJob,
  hasCompletedThrough,
  markJobProcessing,
  markJobSucceeded,
  recordStageProgress,
  type KlCreateIngestionJobInput,
  type KlIngestionJobSnapshot,
} from './ingestion-job.aggregate'
import {
  interruptPipelineOnFailure,
  type KlFailureOutcome,
} from './failure-semantics'
import {
  KL_FREEZE_STAGE,
  KL_PIPELINE_STAGES,
  KL_PUBLICATION_STAGE,
  KL_STAGES_REQUIRING_FREEZE,
  nextStage,
  runStagePlaceholder,
  stageIndex,
  type KlPipelineStage,
  type KlStagePlaceholderResult,
} from './pipeline-stages'
import {
  buildStructuralEligibilityContext,
  evaluatePublicationEligibility,
  markPublicationEligibility,
} from './publication-eligibility'

export type KlAdvanceResult = {
  job: KlIngestionJobSnapshot
  stage: KlPipelineStage
  placeholder: KlStagePlaceholderResult
}

/**
 * Valida que `stage` é a próxima etapa obrigatória (sem saltos).
 */
export function assertValidStageAdvance(
  job: KlIngestionJobSnapshot,
  stage: KlPipelineStage,
): void {
  assertJobNotTerminal(job)

  const expected: KlPipelineStage =
    job.completed_stages.length === 0
      ? KL_PIPELINE_STAGES[0]!
      : (() => {
          const last = job.completed_stages[job.completed_stages.length - 1]!
          const n = nextStage(last)
          if (!n) {
            throw new KlIngestionError(
              'STAGE_ORDER_VIOLATION',
              'Pipeline já concluiu todas as etapas estruturais',
            )
          }
          return n
        })()

  if (stage !== expected) {
    throw new KlIngestionError(
      'STAGE_SKIP_FORBIDDEN',
      `Salto inválido: esperava ${expected}, recebeu ${stage}`,
    )
  }
}

/**
 * Freeze antes de cutover / derivados / publication (KL-04.1 + PR-KL-03).
 */
export function assertFreezeBeforeProtectedStage(
  job: KlIngestionJobSnapshot,
  stage: KlPipelineStage,
): void {
  if (!(KL_STAGES_REQUIRING_FREEZE as readonly string[]).includes(stage)) {
    return
  }
  if (!job.freeze_completed && stage !== KL_FREEZE_STAGE) {
    const code =
      stage === KL_PUBLICATION_STAGE
        ? 'PUBLICATION_BEFORE_FREEZE'
        : stage === 'cutover'
          ? 'CUTOVER_BEFORE_FREEZE'
          : 'DERIVED_BEFORE_FREEZE'
    throw new KlIngestionError(
      code,
      `Etapa ${stage} exige Freeze concluído (PR-KL-03 / KL-04.1)`,
    )
  }
}

/** Publication eligibility estrutural: impossível antes do Freeze. */
export function assertPublicationAfterFreeze(
  job: KlIngestionJobSnapshot,
): void {
  if (job.publication_eligible && !job.freeze_completed) {
    throw new KlIngestionError(
      'PUBLICATION_BEFORE_FREEZE',
      'Publication eligibility impossível antes do Freeze',
    )
  }
}

function applyStageEffects(
  job: KlIngestionJobSnapshot,
  stage: KlPipelineStage,
): KlIngestionJobSnapshot {
  if (stage === KL_FREEZE_STAGE) {
    return recordStageProgress(job, stage, {
      freeze_completed: true,
      version_publication_state: 'ready',
      publication_eligible: false,
    })
  }

  if (stage === KL_PUBLICATION_STAGE) {
    if (!job.freeze_completed) {
      throw new KlIngestionError(
        'PUBLICATION_BEFORE_FREEZE',
        'Publication exige Freeze concluído',
      )
    }
    // PR-KL-05: avalia invariantes; marca elegibilidade sem publicar.
    const decision = evaluatePublicationEligibility(
      buildStructuralEligibilityContext(job),
    )
    const withEligibility = markPublicationEligibility(job, decision)
    return recordStageProgress(withEligibility, stage, {
      publication_eligible: decision.publicationEligible,
    })
  }

  if (stage === 'cutover' || stage === 'derived_artifacts') {
    assertFreezeBeforeProtectedStage(job, stage)
  }

  return recordStageProgress(job, stage)
}

/**
 * Avança exatamente uma etapa (placeholder). Impede saltos e violações de Freeze.
 */
export function advanceStage(
  job: KlIngestionJobSnapshot,
  stage: KlPipelineStage,
): KlAdvanceResult {
  assertValidStageAdvance(job, stage)
  assertFreezeBeforeProtectedStage(job, stage)

  let working = job
  if (working.job_state === 'started') {
    working = markJobProcessing(working)
  }

  const placeholder = runStagePlaceholder(stage)
  const next = applyStageEffects(working, stage)
  assertPublicationAfterFreeze(next)

  return { job: next, stage, placeholder }
}

/**
 * Executa a sequência estrutural completa (placeholders) até job_close + succeeded.
 */
export function runStructuralPipeline(
  input: KlCreateIngestionJobInput,
): KlIngestionJobSnapshot {
  let job = createIngestionJob(input)
  for (const stage of KL_PIPELINE_STAGES) {
    job = advanceStage(job, stage).job
  }
  return markJobSucceeded(job)
}

/**
 * Executa etapas anteriores a `failAt`, depois interrompe sem concluí-la.
 * Modelos: falha bloqueante mid-stage (KL-04.1 §11).
 */
export function runUntilThenFail(
  input: KlCreateIngestionJobInput,
  failAt: KlPipelineStage,
  reason: string,
): KlFailureOutcome {
  let job = createIngestionJob(input)
  const failIdx = stageIndex(failAt)
  for (let i = 0; i < failIdx; i++) {
    job = advanceStage(job, KL_PIPELINE_STAGES[i]!).job
  }
  if (job.job_state === 'started') {
    job = markJobProcessing(job)
  }
  return interruptPipelineOnFailure({
    job,
    reason,
    failed_at_stage: failAt,
  })
}

export function hasFreezeBeforePublication(
  job: KlIngestionJobSnapshot,
): boolean {
  if (!job.completed_stages.includes(KL_PUBLICATION_STAGE)) return true
  return (
    job.freeze_completed &&
    hasCompletedThrough(job, KL_FREEZE_STAGE) &&
    stageIndex(KL_FREEZE_STAGE) < stageIndex(KL_PUBLICATION_STAGE)
  )
}

export const KL_INGESTION_ORCHESTRATOR = {
  role: 'structural-pipeline' as const,
  phase: 'PR-KL-04' as const,
  realProcessing: false as const,
  respectsFreezeRules: true as const,
} as const
