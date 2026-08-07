/**
 * file_ref — contrato canônico (PR-DOC-04 · P2-DOC-REF-FMT).
 *
 * Forma oficial:
 *   storage://user-uploads/{owner_id}/{yyyy}/{mm}/{upload_id}
 *
 * Imutável após emissão.
 * Nunca contém Signed URL.
 * Nunca contém bytes.
 * Nunca contém token.
 * Knowledge Layer trata como string opaca.
 */

import { USER_UPLOADS_BUCKET } from './storage-types'

/** Scheme canônico do file_ref. */
export const FILE_REF_SCHEME = 'storage' as const

/** Prefixo canônico: storage://user-uploads/ */
export const FILE_REF_PREFIX =
  `${FILE_REF_SCHEME}://${USER_UPLOADS_BUCKET}/` as const

/**
 * Partes estruturais do file_ref (plano Upload/Storage).
 * Não é contrato do Knowledge Layer.
 */
export type FileRefParts = {
  owner_id: string
  yyyy: string
  mm: string
  upload_id: string
}

/** Necessidade para emitir file_ref imutável. */
export type FileRefNeed = FileRefParts

const ID_SAFE = /^[a-zA-Z0-9._:-]{1,128}$/
const YYYY = /^\d{4}$/
const MM = /^(0[1-9]|1[0-2])$/

/**
 * Regex canônica:
 * storage://user-uploads/{owner_id}/{yyyy}/{mm}/{upload_id}
 */
export const FILE_REF_PATTERN =
  /^storage:\/\/user-uploads\/([a-zA-Z0-9._:-]{1,128})\/(\d{4})\/(0[1-9]|1[0-2])\/([a-zA-Z0-9._:-]{1,128})$/

/** Emite file_ref canônico imutável. */
export function emitCanonicalFileRef(need: FileRefNeed): string {
  if (!need.owner_id || !ID_SAFE.test(need.owner_id)) {
    throw new Error('file_ref: owner_id_invalid')
  }
  if (!need.upload_id || !ID_SAFE.test(need.upload_id)) {
    throw new Error('file_ref: upload_id_invalid')
  }
  if (!YYYY.test(need.yyyy)) {
    throw new Error('file_ref: yyyy_invalid')
  }
  if (!MM.test(need.mm)) {
    throw new Error('file_ref: mm_invalid')
  }

  return `${FILE_REF_PREFIX}${need.owner_id}/${need.yyyy}/${need.mm}/${need.upload_id}`
}

/** True se a string é file_ref canônico (sem Signed URL / bytes / token). */
export function isCanonicalFileRef(value: string | null | undefined): boolean {
  if (!value || typeof value !== 'string') return false
  return FILE_REF_PATTERN.test(value)
}

/** Parse estrutural — só no plano Upload/Storage. */
export function parseCanonicalFileRef(
  fileRef: string,
): FileRefParts | null {
  const match = FILE_REF_PATTERN.exec(fileRef)
  if (!match) return null
  return {
    owner_id: match[1]!,
    yyyy: match[2]!,
    mm: match[3]!,
    upload_id: match[4]!,
  }
}

/** Guards anti-vazamento: Signed URL / bytes / token nunca são file_ref. */
export function assertOpaqueFileRef(fileRef: string): void {
  if (!isCanonicalFileRef(fileRef)) {
    throw new Error('file_ref: not_canonical')
  }
  const lower = fileRef.toLowerCase()
  if (
    lower.includes('token=') ||
    lower.includes('signature=') ||
    lower.includes('x-amz-') ||
    lower.startsWith('http://') ||
    lower.startsWith('https://') ||
    lower.includes('data:')
  ) {
    throw new Error('file_ref: forbidden_payload')
  }
}
