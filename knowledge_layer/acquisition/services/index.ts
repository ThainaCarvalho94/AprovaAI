/**

 * knowledge_layer/acquisition/services — services do Acquisition Runtime.

 *

 * PR-KA-09: AcquisitionService + SourceService + ValidationService +

 * NormalizationService + ExtractionService + PublicationPreparationService wired.

 * Applications NÃO importam este diretório (Boundary Freeze).

 */



export {

  KlAcquisitionError,

  notWired,

  acquisitionNotFound,

  acquisitionInvalidState,

  acquisitionInvalidInput,

  acquisitionInvalidChannel,

} from './errors'

export type { KlAcquisitionErrorCode } from './errors'



export {

  ACQUISITION_JOB_TRANSITIONS,

  canTransitionAcquisitionJob,

  isAcquisitionJobTerminal,

} from './job-lifecycle'



export { createAcquisitionService } from './acquisition.service'

export type { AcquisitionServiceDeps } from './acquisition.service'

export { createSourceService } from './source.service'

export type { SourceServiceDeps } from './source.service'

export { createValidationService } from './validation.service'

export type { ValidationServiceDeps } from './validation.service'

export { createNormalizationService } from './normalization.service'

export type { NormalizationServiceDeps } from './normalization.service'

export { createExtractionService } from './extraction.service'

export type { ExtractionServiceDeps } from './extraction.service'

export { createPublicationPreparationService } from './publication-preparation.service'

export type { PublicationPreparationServiceDeps } from './publication-preparation.service'



export const KL_ACQUISITION_SERVICES = {

  area: 'services',

  phase: 'PR-KA-09' as const,

  status: 'acquisition-runtime-complete' as const,

  wired: true as const,

  placeholders: false as const,

  acquisition: true as const,

  source: true as const,

  acquisitionJob: true as const,

  validation: true as const,

  normalization: true as const,

  extraction: true as const,

  publicationPreparation: true as const,

  exposesAggregates: false as const,

  upload: false as const,

  ocr: false as const,

  processing: false as const,

  publication: false as const,

} as const


