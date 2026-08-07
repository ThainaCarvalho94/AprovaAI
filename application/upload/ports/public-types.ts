/**
 * application/upload/ports/public-types
 *
 * DTOs estruturais do Upload Service (PR-DOC-05).
 * Lifecycle + file_ref + handoff KS — sem bytes, sem Aggregates KL, sem Signed URL.
 */

import type { UploadServiceMeta } from '../runtime-meta'

/**
 * Estados canônicos do Upload Lifecycle (DOC-01 §4).
 * Post-handoff (queued…available) = projeção via KnowledgeCorrelation (PR-DOC-05).
 */
export const UPLOAD_STATE_ORDER = [
  'selected',
  'uploading',
  'uploaded',
  'registered',
  'cancelled',
  'failed',
  'duplicate',
] as const

export type UploadState = (typeof UPLOAD_STATE_ORDER)[number]

/** Escopo mínimo de upload (sem I/O). */
export type UploadScope = {
  workspace_id: string
  user_id: string | null
  owner_id: string | null
}

/**
 * Pedido de upload — intenção estrutural.
 * Nunca carrega bytes nesta fase (bytesTransfer: false).
 */
export type UploadRequest = {
  intent: string
  scope: UploadScope
  filename: string
  content_type: string
  size_bytes: number | null
  checksum: string | null
  correlation_ref: string | null
}

/**
 * Completar upload estrutural (selected → uploading → uploaded).
 * Sem bytes — confirma intenção / metadata para putObject estrutural.
 */
export type UploadCompletionNeed = {
  upload_id: string
  checksum: string | null
  size_bytes: number | null
  content_type: string | null
}

/** Descritor estrutural de uma sessão de upload. */
export type UploadDescriptor = {
  upload_id: string
  state: UploadState
  filename: string
  content_type: string
  size_bytes: number | null
  /** file_ref opaco — null até registered / duplicate. */
  file_ref: string | null
  created_at: string | null
}

/**
 * Registro estrutural da sessão (após registerUpload).
 */
export type UploadRegistration = {
  upload_id: string
  state: 'selected'
  owner_id: string
  workspace_id: string
  filename: string
  content_type: string
  size_bytes: number | null
  checksum: string | null
  correlation_ref: string | null
  created_at: string
  /** file_ref ainda não emitido. */
  file_ref: null
}

/**
 * Visão de lifecycle — projeção imutável do estado atual.
 */
export type UploadLifecycle = {
  upload_id: string
  state: UploadState
  owner_id: string
  workspace_id: string
  filename: string
  content_type: string
  size_bytes: number | null
  checksum: string | null
  /** file_ref canônico — imutável quando não-null. */
  file_ref: string | null
  object_ref: string | null
  correlation_ref: string | null
  error_code: string | null
  created_at: string
  updated_at: string
  registered_at: string | null
  /** Histórico estrutural de estados (sem I/O). */
  history: readonly UploadState[]
}

/**
 * Referência canônica emitida (file_ref imutável).
 * Nunca Signed URL · nunca bytes · nunca token.
 */
export type UploadReference = {
  upload_id: string
  file_ref: string
  state: 'registered' | 'duplicate'
  owner_id: string
  checksum: string | null
  size_bytes: number | null
  format_hint: string | null
  immutable: true
  is_file_ref: true
  contains_signed_url: false
  contains_bytes: false
  contains_token: false
  emitted_at: string
}

/**
 * Visão após completeUpload (uploaded · sem file_ref ainda).
 */
export type UploadCompletedView = {
  upload_id: string
  state: 'uploaded'
  object_ref: string
  checksum: string | null
  size_bytes: number | null
  content_type: string
  /** file_ref só após emitFileReference. */
  file_ref: null
  stored_bytes: false
  completed_at: string
}

/** Visão de job/sessão de upload (projeção compatível). */
export type UploadJobView = {
  upload_id: string
  state: UploadState
  descriptor: UploadDescriptor
  file_ref: string | null
  checksum: string | null
  size_bytes: number | null
  format_hint: string | null
  error_code: string | null
}

/** Metadados de superfície do Upload Service. */
export type UploadMetadata = UploadServiceMeta & {
  states: readonly UploadState[]
}

/**
 * Entrada append-only do histórico de correlação (PR-DOC-05).
 */
export type KnowledgeCorrelationEntry = {
  event: string
  at: string
  upload_id: string | null
  file_ref: string | null
  import_id: string | null
  acquisition_job_id: string | null
  source_id: string | null
  document_id: string | null
  reason: string | null
}

/**
 * Correlação oficial upload ↔ handoff Knowledge (PR-DOC-05).
 * Cadeia: upload_id → file_ref → import_id → acquisition_job_id → source_id → document_id
 * Sem verdade paralela. Histórico append-only.
 */
export type KnowledgeCorrelation = {
  upload_id: string
  file_ref: string | null
  import_id: string | null
  acquisition_job_id: string | null
  source_id: string | null
  document_id: string | null
  checksum: string | null
  size_bytes: number | null
  correlated_at: string | null
  history: readonly KnowledgeCorrelationEntry[]
}

/** Input de correlação (append / upsert campos). */
export type KnowledgeCorrelationInput = {
  upload_id: string
  file_ref: string | null
  import_id: string | null
  acquisition_job_id: string | null
  source_id: string | null
  document_id: string | null
  checksum: string | null
  size_bytes: number | null
  event: string
  reason: string | null
}

/**
 * Visão legada (PR-DOC-02…04) — import_ref / acquisition_job_ref.
 * Preferir KnowledgeCorrelation.
 */
export type UploadCorrelation = {
  upload_id: string
  file_ref: string | null
  import_ref: string | null
  acquisition_job_ref: string | null
  checksum: string | null
  size_bytes: number | null
  correlated_at: string | null
}

/** Status estrutural da boundary (handoff KS · sem bytes). */
export type UploadStatusView = {
  status: 'document-ingestion-runtime-complete'
  phase: 'PR-DOC-06'
  storage: true
  upload: true
  fileReference: true
  knowledgeServices: true
  handoff: true
  correlation: true
  bytesTransfer: false
  wired: true
}

/** Marker de contratos públicos. */
export const UPLOAD_CONTRACTS = {
  area: 'ports' as const,
  phase: 'PR-DOC-06' as const,
  status: 'document-ingestion-runtime-complete' as const,
  uploadService: true as const,
  storageAdapter: true as const,
  knowledgeUpload: true as const,
  uploadCorrelation: true as const,
  fileReference: true as const,
  handoff: true as const,
  correlation: true as const,
  exposesAggregates: false as const,
  exposesRepositories: false as const,
  exposesBytes: false as const,
  exposesBuckets: true as const,
  exposesKlInternals: false as const,
  publicPortsOnly: true as const,
} as const
