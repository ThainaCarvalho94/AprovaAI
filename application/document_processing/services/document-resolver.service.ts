/**
 * DocumentResolverService — resolve file_ref → DocumentReference (PR-DOC2-02).
 *
 * Valida forma canônica. Não lê bytes. Não faz parse.
 */

import {
  assertOpaqueFileRef,
  isCanonicalFileRef,
} from '../ports/file-ref'
import type { DocumentResolverPort } from '../ports/document-resolver.port'
import type {
  DocumentReference,
  ResolveDocumentNeed,
} from '../ports/public-types'
import { DocumentProcessingError } from './errors'

function toResolveKey(fileRef: string): string {
  // Descriptor opaco — nunca path filesystem / nunca Signed URL.
  return `resolve://${fileRef.replace(/^storage:\/\//, '')}`
}

export function createDocumentResolverService(): DocumentResolverPort {
  return {
    isResolvable(fileRef: string): boolean {
      return isCanonicalFileRef(fileRef)
    },

    async resolve(need: ResolveDocumentNeed): Promise<DocumentReference> {
      const fileRef = need.file_ref?.trim() ?? ''
      if (!fileRef) {
        throw new DocumentProcessingError(
          'INVALID_INPUT',
          'Document Resolver: file_ref obrigatório.',
        )
      }

      try {
        assertOpaqueFileRef(fileRef)
      } catch {
        throw new DocumentProcessingError(
          'INVALID_INPUT',
          'Document Resolver: file_ref inválido ou não opaco (DOC2-01).',
        )
      }

      return {
        file_ref: fileRef,
        format_hint: need.format_hint,
        checksum: need.checksum,
        size_bytes: need.size_bytes,
        resolve_key: toResolveKey(fileRef),
      }
    },
  }
}
