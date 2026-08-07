/**
 * knowledge_layer/services/publication.service — PublicationService (PR-KL-06).
 *
 * Orquestra Publication Eligibility (PR-KL-05). NÃO publica.
 */

import {
  evaluatePublicationEligibility,
  isPipelineStage,
  type KlPipelineStage,
  type KlPublicationEligibilityContext,
} from '../processing'
import type { PublicationServicePort } from '../ports/publication.port'
import type {
  KlDocumentPublicationState,
  KlPublicationEligibilityInput,
  KlPublicationEligibilityView,
  KlVersionPublicationState,
} from '../ports/public-types'
import { KlServiceError } from './errors'

function toPipelineStages(
  stages: readonly string[],
): readonly KlPipelineStage[] {
  return stages.filter(isPipelineStage)
}

function toDomainContext(
  input: KlPublicationEligibilityInput,
): KlPublicationEligibilityContext {
  return {
    version: {
      version_id: input.version.version_id,
      document_id: input.version.document_id,
      publication_state: input.version.publication_state,
    },
    document: {
      document_id: input.document.document_id,
      current_version_id: input.document.current_version_id,
      publication_state: input.document.publication_state,
      deleted_at: input.document.deleted_at,
      scope: input.document.scope,
    },
    job: {
      job_state: input.job.job_state,
      freeze_completed: input.job.freeze_completed,
      completed_stages: toPipelineStages(input.job.completed_stages),
      failure_reason: input.job.failure_reason,
      version_id: input.job.version_id,
      document_id: input.job.document_id,
    },
    integrity_validated: input.integrity_validated,
  }
}

function toPublicDecision(
  decision: ReturnType<typeof evaluatePublicationEligibility>,
): KlPublicationEligibilityView {
  return {
    version_id: decision.version_id,
    document_id: decision.document_id,
    publicationEligible: decision.publicationEligible,
    reasons: [...decision.reasons],
    published: false,
    publication_record_id: null,
  }
}

export function createPublicationService(): PublicationServicePort {
  return {
    evaluateEligibility(
      input: KlPublicationEligibilityInput,
    ): KlPublicationEligibilityView {
      return toPublicDecision(
        evaluatePublicationEligibility(toDomainContext(input)),
      )
    },

    getPublicationState(input: {
      document_state: KlDocumentPublicationState
      version_state: KlVersionPublicationState
    }) {
      return {
        document_state: input.document_state,
        version_state: input.version_state,
      }
    },

    assertEligible(decision: KlPublicationEligibilityView): void {
      if (!decision.publicationEligible) {
        throw new KlServiceError(
          'NOT_ELIGIBLE',
          `Version ${decision.version_id} não é publication-eligible (${decision.reasons.join(', ') || 'unknown'}).`,
        )
      }
      if (decision.published !== false) {
        throw new KlServiceError(
          'NOT_ELIGIBLE',
          'Publication Runtime ainda não existe — published deve ser false.',
        )
      }
    },
  }
}
