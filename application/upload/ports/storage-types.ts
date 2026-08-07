/**
 * DTOs de Storage (PR-DOC-04).
 *
 * Contratos de localização / metadata / signed URL view.
 * Sem bytes. Sem download. Signed URL ≠ file_ref.
 * Storage nunca importa `@/knowledge_layer`.
 */

/** Bucket canônico provisionado. */
export const USER_UPLOADS_BUCKET = 'user-uploads' as const

export type StorageBucketId = typeof USER_UPLOADS_BUCKET

/** Descritor do bucket provisionado (privado). */
export type StorageBucket = {
  id: StorageBucketId
  name: StorageBucketId
  public: false
  provisioned: true
  phase: 'PR-DOC-04'
}

/** Metadados mínimos do objeto (plano Upload — não domínio KL). */
export type StorageMetadata = {
  owner_id: string
  upload_id: string
  checksum: string
  mime: string
  extension: string
  size: number
  created_at: string
}

/** Localização física no Storage (nunca é file_ref). */
export type StorageLocation = {
  bucket: StorageBucketId
  /** Path dentro do bucket: {owner_id}/{yyyy}/{mm}/{upload_id}/{sha256}.{ext} */
  object_path: string
  /** Path lógico completo: user-uploads/{owner_id}/… */
  logical_path: string
  owner_id: string
  upload_id: string
  yyyy: string
  mm: string
  checksum: string
  extension: string
}

/**
 * Referência estrutural de objeto Storage.
 * Nunca é file_ref canônico (`storage://user-uploads/…`).
 */
export type StorageReference = {
  bucket: StorageBucketId
  object_path: string
  logical_path: string
  owner_id: string
  upload_id: string
  checksum: string
  extension: string
  mime: string
  size: number
  created_at: string
  /** Sempre false — file_ref é contrato separado (emitCanonicalFileRef). */
  is_file_ref: false
}

/** Necessidade para montar referência / path (sem bytes). */
export type StorageReferenceNeed = {
  owner_id: string
  upload_id: string
  checksum: string
  mime: string
  extension: string
  size: number
  /** ISO opcional; default now. */
  created_at?: string | null
  /** Relógio opcional para yyyy/mm (testes). */
  at?: Date | null
}

/** Propósito de signed URL (helpers — sem emissão de rede nesta PR). */
export type SignedUrlPurpose = 'read' | 'write'

/**
 * Visão estrutural de signed URL.
 * url permanece null (sem emissão de rede · bytesTransfer: false).
 * is_file_ref sempre false — signed URL ≠ file_ref.
 */
export type SignedUrlView = {
  purpose: SignedUrlPurpose
  bucket: StorageBucketId
  object_path: string
  expires_in_seconds: number
  /** Null — nenhuma Signed URL emitida nesta fase. */
  url: null
  issued: false
  is_file_ref: false
  phase: 'PR-DOC-04'
}

/** Necessidade para resolver signed URL view (sem I/O). */
export type SignedUrlNeed = {
  object_path: string
  purpose: SignedUrlPurpose
  /** Override de TTL; defaults DOC-01 §5.8. */
  expires_in_seconds?: number | null
}

/** Resultado de validação de metadata. */
export type StorageMetadataValidation = {
  valid: boolean
  errors: string[]
  metadata: StorageMetadata | null
}

/** Limites de tamanho (DOC-01 §6.2 · P2-DOC-SIZE-VIDEO). */
export const STORAGE_SIZE_LIMITS = {
  document_bytes: 50 * 1024 * 1024,
  image_bytes: 20 * 1024 * 1024,
  audio_bytes: 100 * 1024 * 1024,
  /** Ajustável via UPLOAD_VIDEO_MAX_BYTES em runtime futuro. */
  video_bytes: 500 * 1024 * 1024,
} as const

/** TTLs sugeridos DOC-01 §5.8 (sem emissão nesta PR). */
export const SIGNED_URL_TTL = {
  write_seconds: 15 * 60,
  read_seconds: 10 * 60,
} as const
