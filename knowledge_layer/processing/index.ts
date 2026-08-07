/**
 * knowledge_layer/processing — Ingestion Job + Publication Eligibility (PR-KL-04/05).
 *
 * Orquestração estrutural do pipeline até Freeze/Cutover/Publication Eligibility.
 * Sem OCR, embeddings, Search, Retrieval, Publication Runtime, Consumers.
 * Applications NÃO importam este diretório (Boundary Freeze).
 */

export { KlIngestionError } from './ingestion-errors'
export type { KlIngestionErrorCode } from './ingestion-errors'

export {
  KL_FAILURE_SEMANTICS,
  assertNoPartialReadyOnFailure,
  assertNoPublicationOnFailure,
  interruptPipelineOnFailure,
  mayPublishAfterFailure,
} from './failure-semantics'
export type { KlFailureContext, KlFailureOutcome } from './failure-semantics'

export {
  KL_INGESTION_JOB_AGGREGATE,
  KL_INGESTION_JOB_STATE_TRANSITIONS,
  assertJobNotTerminal,
  assertJobTransition,
  canTransitionJob,
  createIngestionJob,
  hasCompletedThrough,
  isJobTerminal,
  markJobFailed,
  markJobProcessing,
  markJobSucceeded,
  recordStageProgress,
  toIngestionJobRow,
} from './ingestion-job.aggregate'
export type {
  KlCreateIngestionJobInput,
  KlIngestionJobSnapshot,
} from './ingestion-job.aggregate'

export {
  KL_FREEZE_STAGE,
  KL_PIPELINE,
  KL_PIPELINE_STAGES,
  KL_PUBLICATION_STAGE,
  KL_STAGES_REQUIRING_FREEZE,
  isPipelineStage,
  nextStage,
  runStagePlaceholder,
  stageIndex,
} from './pipeline-stages'
export type {
  KlPipelineStage,
  KlStagePlaceholderResult,
} from './pipeline-stages'

export {
  KL_INGESTION_ORCHESTRATOR,
  advanceStage,
  assertFreezeBeforeProtectedStage,
  assertPublicationAfterFreeze,
  assertValidStageAdvance,
  hasFreezeBeforePublication,
  runStructuralPipeline,
  runUntilThenFail,
} from './orchestrator'
export type { KlAdvanceResult } from './orchestrator'

export {
  KL_PUBLICATION_ELIGIBILITY,
  KL_PUBLICATION_RECORD_EXTENSION,
  KlPublicationEligibilityError,
  assertAssetNotPublicationEligible,
  buildPublicationEligibilityContext,
  buildStructuralEligibilityContext,
  canMarkEligibility,
  evaluatePublicationEligibility,
  isAssetPublicationEligible,
  isPublicationEligible,
  markPublicationEligibility,
} from './publication-eligibility'
export type {
  KlPublicationEligibilityContext,
  KlPublicationEligibilityDecision,
  KlPublicationEligibilityErrorCode,
  KlPublicationIneligibilityReason,
} from './publication-eligibility'

export const KL_PROCESSING = {
  area: 'processing',
  phase: 'PR-KL-04' as const,
  status: 'ingestion-job-skeleton' as const,
  realProcessing: false as const,
  publishes: false as const,
  exposesPublicApi: false as const,
  publicationEligibility: 'PR-KL-05' as const,
} as const
