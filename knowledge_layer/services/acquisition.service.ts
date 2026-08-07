/**
 * knowledge_layer/services/acquisition.service — AcquisitionService público (PR-KA-07…08).
 *
 * Thin adapter: orquestra Acquisition Runtime. Sem regras de domínio.
 * Repositórios / providers / policies / createAcquisitionRuntime nunca
 * aparecem nesta superfície.
 */

import type { AcquisitionServicePort } from '../ports/acquisition.port'
import type {
  AcquisitionJobView,
  AcquisitionRequest,
  ExtractionNeed,
  ExtractionResult,
  NormalizationNeed,
  NormalizationResult,
  PublicationPreparationNeed,
  PublicationPreparationResult,
  RegisteredSource,
  RegisterSourceInput,
  ValidationNeed,
  ValidationResult,
} from '../ports/public-types'
import type { AcquisitionServicePort as RuntimeAcquisitionPort } from '../acquisition/ports/acquisition.port'
import type { ExtractionServicePort as RuntimeExtractionPort } from '../acquisition/ports/extraction.port'
import type { NormalizationServicePort as RuntimeNormalizationPort } from '../acquisition/ports/normalization.port'
import type { PublicationPreparationServicePort as RuntimePublicationPreparationPort } from '../acquisition/ports/publication-preparation.port'
import type { SourceServicePort as RuntimeSourcePort } from '../acquisition/ports/source.port'
import type { ValidationServicePort as RuntimeValidationPort } from '../acquisition/ports/validation.port'

export type AcquisitionServiceDeps = {
  runtime: {
    acquisition: RuntimeAcquisitionPort
    source: RuntimeSourcePort
    validation: RuntimeValidationPort
    normalization: RuntimeNormalizationPort
    extraction: RuntimeExtractionPort
    publicationPreparation: RuntimePublicationPreparationPort
  }
}

export function createAcquisitionService(
  deps: AcquisitionServiceDeps,
): AcquisitionServicePort {
  return {
    createJob(request: AcquisitionRequest): Promise<AcquisitionJobView> {
      return deps.runtime.acquisition.createJob(request)
    },

    registerSource(input: RegisterSourceInput): Promise<RegisteredSource> {
      return deps.runtime.source.registerSource(input)
    },

    /** Leitura exclusiva do Job — sem mutação / sem execução de etapas. */
    resolveJob(jobId: string): Promise<AcquisitionJobView> {
      return deps.runtime.acquisition.getJob(jobId)
    },

    validate(need: ValidationNeed): Promise<ValidationResult> {
      return deps.runtime.validation.validate(need)
    },

    normalize(need: NormalizationNeed): Promise<NormalizationResult> {
      return deps.runtime.normalization.normalize(need)
    },

    extract(need: ExtractionNeed): Promise<ExtractionResult> {
      return deps.runtime.extraction.extract(need)
    },

    preparePublication(
      need: PublicationPreparationNeed,
    ): Promise<PublicationPreparationResult> {
      return deps.runtime.publicationPreparation.preparePublication(need)
    },
  }
}
