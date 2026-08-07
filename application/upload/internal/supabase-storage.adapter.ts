/**
 * SupabaseStorageAdapter (PR-DOC-04).
 *
 * Adapter: bucket · path · referência · signed URL view · metadata ·
 * putObject estrutural (sem bytes). resolveObject NOT_WIRED.
 * Sem cliente supabase.storage. Nunca importa `@/knowledge_layer`.
 */

import type {
  StorageAdapterPort,
  StoragePutNeed,
  StoragePutResult,
} from '../ports/storage-adapter.port'
import type {
  SignedUrlNeed,
  SignedUrlView,
  StorageBucket,
  StorageLocation,
  StorageMetadata,
  StorageMetadataValidation,
  StorageReference,
  StorageReferenceNeed,
} from '../ports/storage-types'
import {
  SIGNED_URL_TTL,
  USER_UPLOADS_BUCKET,
} from '../ports/storage-types'
import { UploadError, notWired } from '../services/errors'

const SHA256_HEX = /^[a-f0-9]{64}$/i
const EXT_SAFE = /^[a-z0-9]{1,16}$/i
const ID_SAFE = /^[a-zA-Z0-9._:-]{1,128}$/

function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n)
}

function normalizeExt(ext: string): string {
  return ext.replace(/^\./, '').toLowerCase()
}

function normalizeChecksum(checksum: string): string {
  return checksum.trim().toLowerCase()
}

function assertReferenceNeed(need: StorageReferenceNeed): string[] {
  const errors: string[] = []
  if (!need.owner_id || !ID_SAFE.test(need.owner_id)) {
    errors.push('owner_id_invalid')
  }
  if (!need.upload_id || !ID_SAFE.test(need.upload_id)) {
    errors.push('upload_id_invalid')
  }
  if (!need.checksum || !SHA256_HEX.test(need.checksum.trim())) {
    errors.push('checksum_invalid')
  }
  if (!need.extension || !EXT_SAFE.test(normalizeExt(need.extension))) {
    errors.push('extension_invalid')
  }
  if (!need.mime || typeof need.mime !== 'string' || need.mime.length < 3) {
    errors.push('mime_invalid')
  }
  if (
    typeof need.size !== 'number' ||
    !Number.isFinite(need.size) ||
    need.size < 0
  ) {
    errors.push('size_invalid')
  }
  return errors
}

function buildPath(need: StorageReferenceNeed): StorageLocation {
  const errors = assertReferenceNeed(need)
  if (errors.length > 0) {
    throw new Error(
      `SupabaseStorageAdapter.buildStoragePath: ${errors.join(',')}`,
    )
  }

  const at = need.at ?? new Date()
  const yyyy = String(at.getUTCFullYear())
  const mm = pad2(at.getUTCMonth() + 1)
  const checksum = normalizeChecksum(need.checksum)
  const extension = normalizeExt(need.extension)
  const object_path = `${need.owner_id}/${yyyy}/${mm}/${need.upload_id}/${checksum}.${extension}`
  const logical_path = `${USER_UPLOADS_BUCKET}/${object_path}`

  return {
    bucket: USER_UPLOADS_BUCKET,
    object_path,
    logical_path,
    owner_id: need.owner_id,
    upload_id: need.upload_id,
    yyyy,
    mm,
    checksum,
    extension,
  }
}

/**
 * Factory do adapter Supabase Storage.
 * putObject é estrutural (sem bytes). Não instancia cliente Supabase.
 */
export function createSupabaseStorageAdapter(): StorageAdapterPort {
  const bucket: StorageBucket = {
    id: USER_UPLOADS_BUCKET,
    name: USER_UPLOADS_BUCKET,
    public: false,
    provisioned: true,
    phase: 'PR-DOC-04',
  }

  return {
    resolveBucket(): StorageBucket {
      return bucket
    },

    buildStoragePath(need: StorageReferenceNeed): StorageLocation {
      return buildPath(need)
    },

    createReference(need: StorageReferenceNeed): StorageReference {
      const location = buildPath(need)
      const created_at =
        need.created_at && need.created_at.length > 0
          ? need.created_at
          : new Date().toISOString()

      return {
        bucket: location.bucket,
        object_path: location.object_path,
        logical_path: location.logical_path,
        owner_id: location.owner_id,
        upload_id: location.upload_id,
        checksum: location.checksum,
        extension: location.extension,
        mime: need.mime,
        size: need.size,
        created_at,
        is_file_ref: false,
      }
    },

    resolveSignedUrl(need: SignedUrlNeed): SignedUrlView {
      if (!need.object_path || need.object_path.includes('..')) {
        throw new Error('SupabaseStorageAdapter.resolveSignedUrl: path_invalid')
      }
      if (need.purpose !== 'read' && need.purpose !== 'write') {
        throw new Error(
          'SupabaseStorageAdapter.resolveSignedUrl: purpose_invalid',
        )
      }

      const defaultTtl =
        need.purpose === 'write'
          ? SIGNED_URL_TTL.write_seconds
          : SIGNED_URL_TTL.read_seconds
      const expires_in_seconds =
        typeof need.expires_in_seconds === 'number' &&
        Number.isFinite(need.expires_in_seconds) &&
        need.expires_in_seconds > 0
          ? Math.floor(need.expires_in_seconds)
          : defaultTtl

      return {
        purpose: need.purpose,
        bucket: USER_UPLOADS_BUCKET,
        object_path: need.object_path,
        expires_in_seconds,
        url: null,
        issued: false,
        is_file_ref: false,
        phase: 'PR-DOC-04',
      }
    },

    validateObjectMetadata(
      metadata: Partial<StorageMetadata> | null | undefined,
    ): StorageMetadataValidation {
      if (!metadata || typeof metadata !== 'object') {
        return { valid: false, errors: ['metadata_missing'], metadata: null }
      }

      const errors: string[] = []
      if (!metadata.owner_id || !ID_SAFE.test(metadata.owner_id)) {
        errors.push('owner_id_invalid')
      }
      if (!metadata.upload_id || !ID_SAFE.test(metadata.upload_id)) {
        errors.push('upload_id_invalid')
      }
      if (
        !metadata.checksum ||
        !SHA256_HEX.test(String(metadata.checksum).trim())
      ) {
        errors.push('checksum_invalid')
      }
      if (
        !metadata.extension ||
        !EXT_SAFE.test(normalizeExt(String(metadata.extension)))
      ) {
        errors.push('extension_invalid')
      }
      if (
        !metadata.mime ||
        typeof metadata.mime !== 'string' ||
        metadata.mime.length < 3
      ) {
        errors.push('mime_invalid')
      }
      if (
        typeof metadata.size !== 'number' ||
        !Number.isFinite(metadata.size) ||
        metadata.size < 0
      ) {
        errors.push('size_invalid')
      }
      if (
        !metadata.created_at ||
        typeof metadata.created_at !== 'string' ||
        Number.isNaN(Date.parse(metadata.created_at))
      ) {
        errors.push('created_at_invalid')
      }

      if (errors.length > 0) {
        return { valid: false, errors, metadata: null }
      }

      return {
        valid: true,
        errors: [],
        metadata: {
          owner_id: metadata.owner_id!,
          upload_id: metadata.upload_id!,
          checksum: normalizeChecksum(metadata.checksum!),
          mime: metadata.mime!,
          extension: normalizeExt(metadata.extension!),
          size: metadata.size!,
          created_at: metadata.created_at!,
        },
      }
    },

    async putObject(need: StoragePutNeed): Promise<StoragePutResult> {
      if (!need.upload_id || !ID_SAFE.test(need.upload_id)) {
        throw new UploadError(
          'INVALID_INPUT',
          'SupabaseStorageAdapter.putObject: upload_id_invalid',
        )
      }
      if (!need.content_type || need.content_type.trim().length < 3) {
        throw new UploadError(
          'INVALID_INPUT',
          'SupabaseStorageAdapter.putObject: content_type_invalid',
        )
      }
      if (
        need.size_bytes !== null &&
        (typeof need.size_bytes !== 'number' ||
          !Number.isFinite(need.size_bytes) ||
          need.size_bytes < 0)
      ) {
        throw new UploadError(
          'INVALID_INPUT',
          'SupabaseStorageAdapter.putObject: size_bytes_invalid',
        )
      }
      if (
        need.checksum !== null &&
        need.checksum.trim() !== '' &&
        !SHA256_HEX.test(need.checksum.trim())
      ) {
        throw new UploadError(
          'INVALID_INPUT',
          'SupabaseStorageAdapter.putObject: checksum_invalid',
        )
      }

      const object_ref =
        need.path_hint && need.path_hint.trim().length > 0
          ? `object://${USER_UPLOADS_BUCKET}/${need.path_hint.trim()}`
          : `object://${USER_UPLOADS_BUCKET}/${need.upload_id}`

      // Estrutural — nenhum byte transferido.
      return {
        object_ref,
        stored: false,
        upload_id: need.upload_id,
        content_type: need.content_type.trim(),
        size_bytes: need.size_bytes,
        checksum: need.checksum
          ? normalizeChecksum(need.checksum)
          : null,
      }
    },

    async resolveObject(_objectRef: string) {
      return notWired('SupabaseStorageAdapter.resolveObject')
    },

    getAdapterStatus() {
      return {
        storage: true as const,
        buckets: true as const,
        wired: false as const,
        upload: true as const,
        bytesTransfer: false as const,
        phase: 'PR-DOC-04' as const,
      }
    },
  }
}
