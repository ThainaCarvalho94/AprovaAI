/**

 * knowledge_layer/acquisition — Bounded Context Acquisition Runtime.

 *

 * PR-KA-09: Final Cleanup & Docs Sync — consolidação da Sprint.

 *            Identity: acquisition-runtime-complete.

 *            Sem Publication Runtime · sem embeddings · sem Search ·

 *            sem Intelligence · Acquire ≠ Publish.

 *

 * Applications NÃO importam este diretório (Boundary Freeze / AT-09).

 * Comunicação de consumo permanece via Knowledge Services (`@/knowledge_layer`).

 * `createAcquisitionRuntime` nunca no barrel público `@/knowledge_layer`.

 *

 * Dependency Direction (obrigatória — KA-01 §9):

 *   Acquisition Platform → Knowledge Layer → Search → Intelligence → LE

 *

 * Isolamento (KA-01 §8 / §9):

 * - Este módulo NÃO importa core/, processing/, repositories/, search/,

 *   intelligence/, consumer_integration, learning_engine, mentor.

 * - Foundation / Search / Intelligence / Consumer Integration permanecem

 *   congelados (AV-KA-01).

 * - Docs KA-01 neste diretório permanecem contratos canônicos.

 */



import { ACQUISITION_RUNTIME_META } from './runtime-meta'



/** Identidade do Acquisition Runtime — superfície interna do bounded context. */

export const KNOWLEDGE_ACQUISITION_RUNTIME = {

  ...ACQUISITION_RUNTIME_META,

  sprint: 2 as const,

  pr: 'PR-KA-09' as const,

} as const



export type KnowledgeAcquisitionRuntime = typeof KNOWLEDGE_ACQUISITION_RUNTIME



/** Alias alinhado à convenção SEARCH_RUNTIME / INTELLIGENCE_RUNTIME. */

export const ACQUISITION_RUNTIME = KNOWLEDGE_ACQUISITION_RUNTIME



export { ACQUISITION_RUNTIME_META } from './runtime-meta'

export type { AcquisitionRuntimeMeta } from './runtime-meta'



export { createAcquisitionRuntime } from './factories'

export type { AcquisitionRuntimeDeps } from './factories/create-acquisition-runtime'

export { KL_ACQUISITION_FACTORIES } from './factories'



export {

  createAcquisitionService,

  createExtractionService,

  createNormalizationService,

  createPublicationPreparationService,

  createSourceService,

  createValidationService,

  KlAcquisitionError,

  KL_ACQUISITION_SERVICES,

  notWired,

  acquisitionNotFound,

  acquisitionInvalidState,

  acquisitionInvalidInput,

  acquisitionInvalidChannel,

  ACQUISITION_JOB_TRANSITIONS,

  canTransitionAcquisitionJob,

  isAcquisitionJobTerminal,

} from './services'

export type {

  AcquisitionServiceDeps,

  ExtractionServiceDeps,

  KlAcquisitionErrorCode,

  NormalizationServiceDeps,

  PublicationPreparationServiceDeps,

  SourceServiceDeps,

  ValidationServiceDeps,

} from './services'



export type {

  AcquisitionChannel,

  AcquisitionChannelPort,

  AcquisitionJobHistory,

  AcquisitionJobHistoryEntry,

  AcquisitionJobPort,

  AcquisitionJobRecord,

  AcquisitionJobState,

  AcquisitionJobView,

  AcquisitionRequest,

  AcquisitionRuntimeServices,

  AcquisitionScope,

  AcquisitionServicePort,

  CanonicalChainValidation,

  CanonicalCreateChunkInput,

  CanonicalCreateDocumentInput,

  CanonicalCreateVersionInput,

  CanonicalReadPort,

  CanonicalTrail,

  CanonicalWritePort,

  ExtractedChunk,

  ExtractedDocument,

  ExtractedVersion,

  ExtractionIssue,

  ExtractionNeed,

  ExtractionPolicyPort,

  ExtractionResult,

  ExtractionServicePort,

  ExtractionSummary,

  NormalizationIssue,

  NormalizationNeed,

  NormalizationPolicyPort,

  NormalizationResult,

  NormalizationRule,

  NormalizationRuleId,

  NormalizationServicePort,

  NormalizationSummary,

  NormalizedDescriptor,

  PlannedStructuralChunk,

  PublicationEligibilityInput,

  PublicationEligibilityPort,

  PublicationEligibilityView,

  PublicationPreparation,

  PublicationPreparationIssue,

  PublicationPreparationNeed,

  PublicationPreparationResult,

  PublicationPreparationServicePort,

  PublicationPreparationSummary,

  RegisteredSource,

  RegisterSourceInput,

  SourceDescriptor,

  SourceKind,

  SourceServicePort,

  ValidationCheck,

  ValidationCheckId,

  ValidationCheckOutcome,

  ValidationIssue,

  ValidationNeed,

  ValidationPolicyPort,

  ValidationResult,

  ValidationServicePort,

  ValidationStatus,

  ValidationSummary,

} from './ports'



export { ACQUISITION_INTAKE_CHANNELS, KL_ACQUISITION_CONTRACTS } from './ports'



export {

  createInMemoryAcquisitionJobStore,

  createInMemoryAcquisitionSourceStore,

  createInMemoryCanonicalStore,

  createStructuralAcquisitionChannelRegistry,

  createStructuralValidationPolicy,

  createStructuralNormalizationPolicy,

  createStructuralExtractionPolicy,

  createStructuralPublicationEligibility,

  STRUCTURAL_MAX_SIZE_BYTES,

  STRUCTURAL_SUPPORTED_FORMATS,

  STRUCTURAL_DEFAULT_ENCODING,

  STRUCTURAL_DEFAULT_LANGUAGE,

  KL_ACQUISITION_INTERNAL,

} from './internal'

export type { AcquisitionSourceStore, CanonicalStore } from './internal'



export { KL_ACQUISITION_TYPES } from './types'


