/**
 * knowledge_layer/services/version.service — VersionService (PR-KL-06).
 *
 * Resolução / histórico públicos. isReady delega Domain (Freeze).
 */

import { isVersionReady } from '../core'
import type { VersionServicePort } from '../ports/version.port'
import type {
  KlVersionPublicationState,
  KlVersionRef,
  KlVersionView,
} from '../ports/public-types'
import { notWired } from './errors'

export function createVersionService(): VersionServicePort {
  return {
    async getById(_versionId: string): Promise<KlVersionView | null> {
      return notWired('VersionService.getById')
    },

    async getCurrentForDocument(
      _documentId: string,
    ): Promise<KlVersionView | null> {
      return notWired('VersionService.getCurrentForDocument')
    },

    async getHistory(
      _documentId: string,
    ): Promise<readonly KlVersionView[]> {
      return notWired('VersionService.getHistory')
    },

    isReady(publicationState: KlVersionPublicationState): boolean {
      return isVersionReady(publicationState)
    },

    toRef(versionId: string, documentId: string): KlVersionRef {
      return { version_id: versionId, document_id: documentId }
    },
  }
}
