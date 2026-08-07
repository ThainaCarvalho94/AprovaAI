/**
 * StorageAdapterPort — contrato de Storage (PR-DOC-04).
 *
 * Provisioning + putObject estrutural (sem bytes).
 * resolveObject permanece NOT_WIRED.
 * Storage nunca importa `@/knowledge_layer`.
 */

import type {
  SignedUrlNeed,
  SignedUrlView,
  StorageBucket,
  StorageLocation,
  StorageMetadata,
  StorageMetadataValidation,
  StorageReference,
  StorageReferenceNeed,
} from './storage-types'

export type StoragePutNeed = {
  upload_id: string
  path_hint: string | null
  content_type: string
  size_bytes: number | null
  checksum: string | null
}

/**
 * Resultado estrutural de put — sem transferência de bytes.
 * object_ref ≠ file_ref canônico.
 */
export type StoragePutResult = {
  /** Referência estrutural de objeto (não é file_ref). */
  object_ref: string
  /** Sempre false enquanto bytesTransfer = false. */
  stored: false
  upload_id: string
  content_type: string
  size_bytes: number | null
  checksum: string | null
}

export type StorageAdapterPort = {
  /** Bucket canônico provisionado (user-uploads · privado). */
  resolveBucket(): StorageBucket

  /**
   * Path convention:
   * user-uploads/{owner_id}/{yyyy}/{mm}/{upload_id}/{sha256}.{ext}
   */
  buildStoragePath(need: StorageReferenceNeed): StorageLocation

  /** Referência estrutural (sem persistir bytes). */
  createReference(need: StorageReferenceNeed): StorageReference

  /**
   * Visão estrutural de signed URL — sem emissão de rede.
   * Signed URL ≠ file_ref.
   */
  resolveSignedUrl(need: SignedUrlNeed): SignedUrlView

  /** Valida shape de metadata (sem I/O / sem bytes). */
  validateObjectMetadata(
    metadata: Partial<StorageMetadata> | null | undefined,
  ): StorageMetadataValidation

  /**
   * Put estrutural — assinatura wired; nenhum upload real de bytes.
   * Retorna object_ref placeholder. stored sempre false.
   */
  putObject(need: StoragePutNeed): Promise<StoragePutResult>

  /**
   * Resolve object_ref → existência — NOT_WIRED (sem I/O real).
   */
  resolveObject(objectRef: string): Promise<{ exists: false; object_ref: string }>

  /** Metadata do adapter (sem I/O de bytes). */
  getAdapterStatus(): {
    storage: true
    buckets: true
    wired: false
    upload: true
    bytesTransfer: false
    phase: 'PR-DOC-04'
  }
}
