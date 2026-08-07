/**
 * knowledge_layer/ports/version.port — contrato público VersionService.
 */

import type {
  KlVersionPublicationState,
  KlVersionRef,
  KlVersionView,
} from './public-types'

export type VersionServicePort = {
  /** Resolve versão por identidade. Persistência: wiring futuro. */
  getById(versionId: string): Promise<KlVersionView | null>

  /** Current version do documento (consulta). Persistência: wiring futuro. */
  getCurrentForDocument(documentId: string): Promise<KlVersionView | null>

  /** Histórico público de versões. Persistência: wiring futuro. */
  getHistory(documentId: string): Promise<readonly KlVersionView[]>

  /**
   * Indica se o estado público corresponde a Version frozen/ready.
   * Delega Domain (Freeze Rules) — não duplica regra.
   */
  isReady(publicationState: KlVersionPublicationState): boolean

  toRef(versionId: string, documentId: string): KlVersionRef
}
