/**
 * application/upload — Upload Service (PR-DOC-06 · document-ingestion-runtime-complete).
 *
 * Camada de aplicação fora do Knowledge Layer.
 * Orquestra: Frontend → Upload Service → Storage Adapter → file_ref → KS.
 *
 * NÃO é runtime do KL. NÃO é Bounded Context novo.
 * Nunca importa: knowledge_layer/acquisition/** · product_publication/** ·
 * core/ · processing/ · search/ · intelligence/ · create*Runtime internos.
 *
 * Porta Knowledge: exclusivamente `@/knowledge_layer` (tipo / injeção).
 * Handoff: productPublication.import.createImport · acquisition.registerSource ·
 * acquisition.createJob. Sem bytes · sem OCR · sem UI · sem IA.
 */

import { UPLOAD_SERVICE_META } from './runtime-meta'

/** Identidade do Upload Service — superfície de módulo (aplicação). */
export const UPLOAD_SERVICE = {
  ...UPLOAD_SERVICE_META,
  sprint: 3 as const,
  pr: 'PR-DOC-06' as const,
} as const

export type UploadServiceIdentity = typeof UPLOAD_SERVICE

export { UPLOAD_SERVICE_META } from './runtime-meta'
export type { UploadServiceMeta } from './runtime-meta'

export { createUploadService } from './factories'
export type {
  UploadServiceComposition,
  UploadServiceDeps,
} from './factories/create-upload-service'
export { UPLOAD_FACTORIES } from './factories'

export {
  assertValidRequest,
  createUploadApplicationService,
  createUploadCorrelationService,
  createUploadValidationService,
  UploadError,
  notWired,
  UPLOAD_SERVICES,
} from './services'

export type {
  UploadApplicationServiceDeps,
  UploadErrorCode,
  UploadValidationResult,
  UploadValidationService,
} from './services'

export type {
  FileRefNeed,
  FileRefParts,
  KnowledgeCorrelation,
  KnowledgeCorrelationEntry,
  KnowledgeCorrelationInput,
  KnowledgeHandoff,
  KnowledgeHandoffNeed,
  KnowledgeHandoffView,
  KnowledgeImportView,
  KnowledgeJobView,
  KnowledgeRegistration,
  KnowledgeUploadPort,
  SignedUrlNeed,
  SignedUrlPurpose,
  SignedUrlView,
  StorageAdapterPort,
  StorageBucket,
  StorageBucketId,
  StorageLocation,
  StorageMetadata,
  StorageMetadataValidation,
  StoragePutNeed,
  StoragePutResult,
  StorageReference,
  StorageReferenceNeed,
  UploadCompletedView,
  UploadCompletionNeed,
  UploadCorrelation,
  UploadCorrelationPort,
  UploadDescriptor,
  UploadJobView,
  UploadLifecycle,
  UploadMetadata,
  UploadReference,
  UploadRegistration,
  UploadRequest,
  UploadScope,
  UploadServicePort,
  UploadState,
  UploadStatusView,
} from './ports'

export {
  FILE_REF_PATTERN,
  FILE_REF_PREFIX,
  FILE_REF_SCHEME,
  SIGNED_URL_TTL,
  STORAGE_SIZE_LIMITS,
  UPLOAD_CONTRACTS,
  UPLOAD_STATE_ORDER,
  USER_UPLOADS_BUCKET,
  assertOpaqueFileRef,
  emitCanonicalFileRef,
  isCanonicalFileRef,
  parseCanonicalFileRef,
} from './ports'

export { UPLOAD_TYPES } from './types'
export {
  createKnowledgeUploadAdapter,
  createKnowledgeUploadPlaceholder,
  createStorageAdapterPlaceholder,
  createSupabaseStorageAdapter,
  UPLOAD_INTERNAL,
} from './internal'
export type {
  KnowledgeUploadAdapterDeps,
  KnowledgeUploadPlaceholderDeps,
} from './internal'
