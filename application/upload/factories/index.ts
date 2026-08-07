/**
 * application/upload/factories — composição-only (PR-DOC-06).
 */

export { createUploadService } from './create-upload-service'
export type {
  UploadServiceComposition,
  UploadServiceDeps,
} from './create-upload-service'

export const UPLOAD_FACTORIES = {
  area: 'factories' as const,
  phase: 'PR-DOC-06' as const,
  status: 'document-ingestion-runtime-complete' as const,
  composesOnly: true as const,
  wired: true as const,
  upload: true as const,
  storage: true as const,
  fileReference: true as const,
  handoff: true as const,
  knowledgeServices: true as const,
  storageAdapter: true as const,
  supabaseStorageAdapter: true as const,
  correlation: true as const,
  noKlInternals: true as const,
} as const
