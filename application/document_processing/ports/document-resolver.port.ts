/**
 * DocumentResolverPort — resolve file_ref → DocumentReference (PR-DOC2-02).
 *
 * Valida forma canônica. Não lê bytes. Não faz parse.
 */

import type {
  DocumentReference,
  ResolveDocumentNeed,
} from './public-types'

export type DocumentResolverPort = {
  /**
   * Resolve file_ref opaco → DocumentReference estrutural.
   * Sem bytes · sem Storage client · sem parse.
   */
  resolve(need: ResolveDocumentNeed): Promise<DocumentReference>

  /** True se file_ref é canônico e opaco. */
  isResolvable(fileRef: string): boolean
}
