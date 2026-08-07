/**
 * application/upload/services — orquestração lifecycle + handoff (PR-DOC-06).
 *
 * Lifecycle + file_ref + handoff KS. Sem transferência de bytes.
 */

export { UploadError, notWired } from './errors'
export type { UploadErrorCode } from './errors'

export { createUploadApplicationService } from './upload.service'
export type { UploadApplicationServiceDeps } from './upload.service'

export {
  assertValidRequest,
  createUploadValidationService,
} from './upload-validation.service'
export type {
  UploadValidationResult,
  UploadValidationService,
} from './upload-validation.service'

export { createUploadCorrelationService } from './upload-correlation.service'

export const UPLOAD_SERVICES = {
  area: 'services' as const,
  phase: 'PR-DOC-06' as const,
  status: 'document-ingestion-runtime-complete' as const,
  orchestratesOnly: true as const,
  upload: true as const,
  storage: true as const,
  fileReference: true as const,
  handoff: true as const,
  correlation: true as const,
  uploadService: true as const,
  uploadValidation: true as const,
  uploadCorrelation: true as const,
  placeholders: false as const,
  wired: true as const,
  bytesTransfer: false as const,
} as const
