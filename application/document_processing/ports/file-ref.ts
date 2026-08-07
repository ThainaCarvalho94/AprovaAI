/**
 * file_ref — validação local opaca (PR-DOC2-02).
 *
 * Forma canônica (DOC-01):
 *   storage://user-uploads/{owner_id}/{yyyy}/{mm}/{upload_id}
 *
 * Document Processing consome file_ref sem importar internals do Upload Service.
 * Nunca bytes · nunca Signed URL · nunca path local na superfície pública.
 */

/** Scheme canônico do file_ref. */
export const FILE_REF_SCHEME = 'storage' as const

/** Prefixo canônico: storage://user-uploads/ */
export const FILE_REF_PREFIX = `${FILE_REF_SCHEME}://user-uploads/` as const

/**
 * Regex canônica:
 * storage://user-uploads/{owner_id}/{yyyy}/{mm}/{upload_id}
 */
export const FILE_REF_PATTERN =
  /^storage:\/\/user-uploads\/([a-zA-Z0-9._:-]{1,128})\/(\d{4})\/(0[1-9]|1[0-2])\/([a-zA-Z0-9._:-]{1,128})$/

/** True se a string é file_ref canônico (sem Signed URL / bytes / token). */
export function isCanonicalFileRef(value: string | null | undefined): boolean {
  if (!value || typeof value !== 'string') return false
  return FILE_REF_PATTERN.test(value)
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
