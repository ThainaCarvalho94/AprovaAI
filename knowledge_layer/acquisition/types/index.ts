/**

 * knowledge_layer/acquisition/types — tipos do bounded context Acquisition.

 *

 * Contratos de identidade / efêmeros estruturais (PR-KA-09).

 * Sem vetores, sem rows físicas, sem Asset, sem SQL, sem Aggregates Foundation.

 * Applications NÃO importam este diretório (Boundary Freeze).

 */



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

} from '../ports/public-types'



export { ACQUISITION_INTAKE_CHANNELS } from '../ports/public-types'



export const KL_ACQUISITION_TYPES = {

  area: 'types',

  phase: 'PR-KA-09' as const,

  status: 'acquisition-runtime-complete' as const,

  exposesVectors: false as const,

  exposesIndexRows: false as const,

  exposesAsset: false as const,

  exposesAggregates: false as const,

  exposesDocument: false as const,

  exposesVersion: false as const,

  exposesChunk: false as const,

  exposesRepositories: false as const,

} as const


