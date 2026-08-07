/**

 * knowledge_layer/acquisition/ports — contratos públicos do Acquisition Runtime.

 *

 * PR-KA-09: PublicationPreparationPort + PublicationEligibilityPort +

 * CanonicalRead; Extraction/Validation/Normalization/Acquisition/Source wired.

 * Sem providers, SQL, upload físico ou OCR inteligente.

 * Applications NÃO importam este diretório (Boundary Freeze).

 * Superfície do BC = `@/knowledge_layer/acquisition` barrel (interno).

 */



import type { AcquisitionServicePort } from './acquisition.port'

import type { AcquisitionChannelPort } from './acquisition-channel.port'

import type { AcquisitionJobPort } from './acquisition-job.port'

import type { CanonicalReadPort } from './canonical-read.port'

import type { CanonicalWritePort } from './canonical-write.port'

import type { ExtractionServicePort } from './extraction.port'

import type { NormalizationServicePort } from './normalization.port'

import type { PublicationPreparationServicePort } from './publication-preparation.port'

import type { SourceServicePort } from './source.port'

import type { ValidationServicePort } from './validation.port'



export type { AcquisitionServicePort } from './acquisition.port'

export type { AcquisitionJobPort, AcquisitionJobRecord } from './acquisition-job.port'

export type { AcquisitionChannelPort } from './acquisition-channel.port'

export type { SourceServicePort, RegisterSourceInput } from './source.port'

export type { ValidationServicePort } from './validation.port'

export type { ValidationPolicyPort } from './validation-policy.port'

export type { NormalizationServicePort } from './normalization.port'

export type { NormalizationPolicyPort } from './normalization-policy.port'

export type { ExtractionServicePort } from './extraction.port'

export type { ExtractionPolicyPort, PlannedStructuralChunk } from './extraction-policy.port'

export type { CanonicalReadPort, CanonicalTrail } from './canonical-read.port'

export type {

  CanonicalWritePort,

  CanonicalCreateDocumentInput,

  CanonicalCreateVersionInput,

  CanonicalCreateChunkInput,

} from './canonical-write.port'

export type {

  PublicationPreparationServicePort,

  CanonicalChainValidation,

} from './publication-preparation.port'

export type {

  PublicationEligibilityPort,

  PublicationEligibilityInput,

} from './publication-eligibility.port'



export type {

  AcquisitionChannel,

  AcquisitionJobHistory,

  AcquisitionJobHistoryEntry,

  AcquisitionJobState,

  AcquisitionJobView,

  AcquisitionRequest,

  AcquisitionScope,

  ExtractedChunk,

  ExtractedDocument,

  ExtractedVersion,

  ExtractionIssue,

  ExtractionNeed,

  ExtractionResult,

  ExtractionSummary,

  NormalizationIssue,

  NormalizationNeed,

  NormalizationResult,

  NormalizationRule,

  NormalizationRuleId,

  NormalizationSummary,

  NormalizedDescriptor,

  PublicationEligibilityView,

  PublicationPreparation,

  PublicationPreparationIssue,

  PublicationPreparationNeed,

  PublicationPreparationResult,

  PublicationPreparationSummary,

  RegisteredSource,

  SourceDescriptor,

  SourceKind,

  ValidationCheck,

  ValidationCheckId,

  ValidationCheckOutcome,

  ValidationIssue,

  ValidationNeed,

  ValidationResult,

  ValidationStatus,

  ValidationSummary,

} from './public-types'



export { ACQUISITION_INTAKE_CHANNELS } from './public-types'



/** Bundle tipado composto pela factory (composição-only). */

export type AcquisitionRuntimeServices = {

  acquisition: AcquisitionServicePort

  source: SourceServicePort

  validation: ValidationServicePort

  normalization: NormalizationServicePort

  extraction: ExtractionServicePort

  publicationPreparation: PublicationPreparationServicePort

  /** Contratos estruturais expostos para inspeção / testes. */

  channels: AcquisitionChannelPort

  jobs: AcquisitionJobPort

  canonicalRead: CanonicalReadPort

  canonicalWrite: CanonicalWritePort

}



export const KL_ACQUISITION_CONTRACTS = {

  area: 'ports',

  phase: 'PR-KA-09' as const,

  status: 'acquisition-runtime-complete' as const,

  acquisitionJob: true as const,

  channels: true as const,

  validation: true as const,

  validationPolicy: true as const,

  normalization: true as const,

  normalizationPolicy: true as const,

  extraction: true as const,

  extractionPolicy: true as const,

  canonicalRead: true as const,

  canonicalWrite: true as const,

  publicationPreparation: true as const,

  publicationEligibility: true as const,

  exposesVectors: false as const,

  exposesIndexRows: false as const,

  exposesAsset: false as const,

  exposesAggregates: false as const,

  /** Extrai artefatos estruturais; não expõe Aggregates Foundation. */

  exposesDocument: false as const,

  exposesVersion: false as const,

  exposesChunk: false as const,

  exposesRepositories: false as const,

  exposesUpload: false as const,

  exposesOcr: false as const,

  exposesSearch: false as const,

  exposesIntelligence: false as const,

  exposesLearningEngine: false as const,

  exposesPublication: false as const,

} as const


