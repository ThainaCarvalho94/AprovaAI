/**
 * application/upload/internal — adapters / placeholders (PR-DOC-06).
 *
 * SupabaseStorageAdapter: provisioning + putObject estrutural (sem bytes).
 * KnowledgeUploadAdapter: handoff KS via `@/knowledge_layer` público.
 * Sem SQL em runtime. Sem cliente supabase.storage.
 */

export { createSupabaseStorageAdapter } from './supabase-storage.adapter'
export { createStorageAdapterPlaceholder } from './storage-adapter.placeholder'
export {
  createKnowledgeUploadAdapter,
} from './knowledge-upload.adapter'
export type { KnowledgeUploadAdapterDeps } from './knowledge-upload.adapter'
export {
  createKnowledgeUploadPlaceholder,
} from './knowledge-upload.placeholder'
export type { KnowledgeUploadPlaceholderDeps } from './knowledge-upload.placeholder'

export const UPLOAD_INTERNAL = {
  area: 'internal' as const,
  phase: 'PR-DOC-06' as const,
  status: 'document-ingestion-runtime-complete' as const,
  wired: true as const,
  reserved: true as const,
  storageAdapterPlaceholder: true as const,
  supabaseStorageAdapter: true as const,
  knowledgeUploadAdapter: true as const,
  knowledgeUploadPlaceholder: true as const,
  persistence: false as const,
  sql: false as const,
  upload: true as const,
  storage: true as const,
  buckets: true as const,
  fileReference: true as const,
  handoff: true as const,
  correlation: true as const,
  bytesTransfer: false as const,
} as const
