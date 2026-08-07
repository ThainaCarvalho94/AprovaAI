/**
 * application/upload/ports — contratos públicos do Upload Service.
 *
 * PR-DOC-05: lifecycle + file_ref + Storage + handoff KS.
 * Sem services/factories/internal.
 */

export type { UploadServicePort } from './upload-service.port'

export type {
  StorageAdapterPort,
  StoragePutNeed,
  StoragePutResult,
} from './storage-adapter.port'

export type {
  KnowledgeUploadPort,
  KnowledgeHandoff,
  KnowledgeHandoffNeed,
  KnowledgeHandoffView,
  KnowledgeImportView,
  KnowledgeJobView,
  KnowledgeRegistration,
} from './knowledge-upload.port'

export type { UploadCorrelationPort } from './upload-correlation.port'

export type {
  KnowledgeCorrelation,
  KnowledgeCorrelationEntry,
  KnowledgeCorrelationInput,
  UploadCompletedView,
  UploadCompletionNeed,
  UploadCorrelation,
  UploadDescriptor,
  UploadJobView,
  UploadLifecycle,
  UploadMetadata,
  UploadReference,
  UploadRegistration,
  UploadRequest,
  UploadScope,
  UploadState,
  UploadStatusView,
} from './public-types'

export { UPLOAD_CONTRACTS, UPLOAD_STATE_ORDER } from './public-types'

export type {
  FileRefNeed,
  FileRefParts,
} from './file-ref'

export {
  FILE_REF_PATTERN,
  FILE_REF_PREFIX,
  FILE_REF_SCHEME,
  assertOpaqueFileRef,
  emitCanonicalFileRef,
  isCanonicalFileRef,
  parseCanonicalFileRef,
} from './file-ref'

export type {
  SignedUrlNeed,
  SignedUrlPurpose,
  SignedUrlView,
  StorageBucket,
  StorageBucketId,
  StorageLocation,
  StorageMetadata,
  StorageMetadataValidation,
  StorageReference,
  StorageReferenceNeed,
} from './storage-types'

export {
  SIGNED_URL_TTL,
  STORAGE_SIZE_LIMITS,
  USER_UPLOADS_BUCKET,
} from './storage-types'
