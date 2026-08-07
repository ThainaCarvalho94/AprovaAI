/**
 * knowledge_layer/acquisition/services/job-lifecycle — máquina de estados do Job.
 *
 * created → pending → accepted | rejected
 * accepted → ready_for_validation
 * ready_for_validation → validation_passed | validation_failed
 * validation_passed → ready_for_normalization
 * ready_for_normalization → normalized → ready_for_extraction
 * ready_for_extraction → extracted → ready_for_publication_preparation
 * ready_for_publication_preparation → publication_prepared → ready_for_publication
 *
 * Append-only no histórico. Sem publicação / interpretação / Search.
 */

import type { AcquisitionJobState } from '../ports/public-types'

export const ACQUISITION_JOB_TRANSITIONS: Readonly<
  Record<AcquisitionJobState, readonly AcquisitionJobState[]>
> = {
  created: ['pending'],
  pending: ['accepted', 'rejected'],
  accepted: ['ready_for_validation'],
  rejected: [],
  ready_for_validation: ['validation_passed', 'validation_failed'],
  validation_passed: ['ready_for_normalization'],
  validation_failed: [],
  ready_for_normalization: ['normalized'],
  normalized: ['ready_for_extraction'],
  ready_for_extraction: ['extracted'],
  extracted: ['ready_for_publication_preparation'],
  ready_for_publication_preparation: ['publication_prepared'],
  publication_prepared: ['ready_for_publication'],
  ready_for_publication: [],
} as const

export function canTransitionAcquisitionJob(
  from: AcquisitionJobState,
  to: AcquisitionJobState,
): boolean {
  return ACQUISITION_JOB_TRANSITIONS[from].includes(to)
}

export function isAcquisitionJobTerminal(state: AcquisitionJobState): boolean {
  return (
    state === 'rejected' ||
    state === 'validation_failed' ||
    state === 'ready_for_publication'
  )
}
