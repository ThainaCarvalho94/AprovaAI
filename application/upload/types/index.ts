/**
 * application/upload/types — tipos públicos do Upload Service.
 *
 * PR-DOC-06: reexport estrutural dos DTOs de ports (lifecycle + file_ref + handoff).
 * Sem Aggregates, Repositories, entidades KL, SQL, bytes.
 */

export type {
  KnowledgeCorrelation,
  KnowledgeCorrelationEntry,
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
} from '../ports/public-types'

export { UPLOAD_STATE_ORDER } from '../ports/public-types'

export type {
  KnowledgeHandoff,
  KnowledgeHandoffNeed,
  KnowledgeHandoffView,
  KnowledgeImportView,
  KnowledgeJobView,
  KnowledgeRegistration,
} from '../ports/knowledge-upload.port'

export type {
  FileRefNeed,
  FileRefParts,
} from '../ports/file-ref'

export {
  FILE_REF_PATTERN,
  FILE_REF_PREFIX,
  emitCanonicalFileRef,
  isCanonicalFileRef,
} from '../ports/file-ref'

export type {
  SignedUrlView,
  StorageBucket,
  StorageLocation,
  StorageMetadata,
  StorageReference,
} from '../ports/storage-types'

export const UPLOAD_TYPES = {
  area: 'types' as const,
  phase: 'PR-DOC-06' as const,
  status: 'document-ingestion-runtime-complete' as const,
  exposesAggregates: false as const,
  exposesRepositories: false as const,
  exposesBytes: false as const,
  exposesBuckets: true as const,
  exposesKlInternals: false as const,
  contractsOnly: true as const,
  upload: true as const,
  storage: true as const,
  fileReference: true as const,
  handoff: true as const,
  correlation: true as const,
} as const
