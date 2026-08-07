/**

 * knowledge_layer/acquisition/internal — adapters / stores de runtime.

 *

 * PR-KA-09: stores em memória + políticas estruturais de Validation,

 * Normalization, Extraction e Publication Eligibility + store canônico.

 * Sem SQL, sem upload físico, sem OCR inteligente, sem providers externos.

 * Applications NÃO importam este diretório (Boundary Freeze).

 */



export { createInMemoryAcquisitionJobStore } from './in-memory-job-store'

export { createInMemoryAcquisitionSourceStore } from './in-memory-source-store'

export type { AcquisitionSourceStore } from './in-memory-source-store'

export { createInMemoryCanonicalStore } from './in-memory-canonical-store'

export type { CanonicalStore } from './in-memory-canonical-store'

export { createStructuralAcquisitionChannelRegistry } from './in-memory-channel-registry'

export {

  createStructuralValidationPolicy,

  STRUCTURAL_MAX_SIZE_BYTES,

  STRUCTURAL_SUPPORTED_FORMATS,

} from './structural-validation-policy'

export {

  createStructuralNormalizationPolicy,

  STRUCTURAL_DEFAULT_ENCODING,

  STRUCTURAL_DEFAULT_LANGUAGE,

} from './structural-normalization-policy'

export { createStructuralExtractionPolicy } from './structural-extraction-policy'

export { createStructuralPublicationEligibility } from './structural-publication-eligibility'



export const KL_ACQUISITION_INTERNAL = {

  area: 'internal',

  phase: 'PR-KA-09' as const,

  status: 'acquisition-runtime-complete' as const,

  wired: true as const,

  reserved: false as const,

  inMemoryStores: true as const,

  validationPolicy: true as const,

  normalizationPolicy: true as const,

  extractionPolicy: true as const,

  publicationEligibility: true as const,

  canonicalStore: true as const,

  upload: false as const,

  ocr: false as const,

  sql: false as const,

  search: false as const,

  intelligence: false as const,

  foundation: false as const,

  consumerIntegration: false as const,

  learningEngine: false as const,

} as const


