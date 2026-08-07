/**
 * UploadValidationService — validação estrutural (PR-DOC-02).
 *
 * Valida forma de UploadRequest. Sem bytes. Sem Storage. Sem ACL real.
 */

import type { UploadRequest, UploadScope } from '../ports/public-types'
import { UploadError } from './errors'

export type UploadValidationResult = {
  valid: boolean
  reasons: string[]
}

export type UploadValidationService = {
  validateRequest(request: UploadRequest): UploadValidationResult
  validateScope(scope: UploadScope): UploadValidationResult
}

export function createUploadValidationService(): UploadValidationService {
  return {
    validateScope(scope: UploadScope): UploadValidationResult {
      const reasons: string[] = []
      if (!scope.workspace_id || scope.workspace_id.trim() === '') {
        reasons.push('workspace_id_required')
      }
      return { valid: reasons.length === 0, reasons }
    },

    validateRequest(request: UploadRequest): UploadValidationResult {
      const reasons: string[] = []
      if (!request.intent || request.intent.trim() === '') {
        reasons.push('intent_required')
      }
      if (!request.filename || request.filename.trim() === '') {
        reasons.push('filename_required')
      }
      if (!request.content_type || request.content_type.trim() === '') {
        reasons.push('content_type_required')
      }
      const scopeResult = this.validateScope(request.scope)
      reasons.push(...scopeResult.reasons)

      if (
        request.size_bytes !== null &&
        (typeof request.size_bytes !== 'number' || request.size_bytes < 0)
      ) {
        reasons.push('size_bytes_invalid')
      }

      return { valid: reasons.length === 0, reasons }
    },
  }
}

/** Falha tipada se request estruturalmente inválido. */
export function assertValidRequest(
  validation: UploadValidationService,
  request: UploadRequest,
): void {
  const result = validation.validateRequest(request)
  if (!result.valid) {
    throw new UploadError(
      'INVALID_INPUT',
      `Upload Service: request inválido (${result.reasons.join(', ')}).`,
    )
  }
}
