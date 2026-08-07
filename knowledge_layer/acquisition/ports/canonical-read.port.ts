/**
 * knowledge_layer/acquisition/ports/canonical-read.port — CanonicalReadPort.
 *
 * Leitura canônica estrutural (PR-KA-05).
 * Projeção dos contratos públicos do Knowledge Layer (Document / Version / Chunk).
 * Sem Aggregates Foundation, sem Repositories, sem SQL, sem Search.
 * Somente leitura — nunca muta artefatos canônicos.
 */

import type {
  ExtractedChunk,
  ExtractedDocument,
  ExtractedVersion,
} from './public-types'

/** Trilha canônica Source → Document → Version → Chunk. */
export type CanonicalTrail = {
  chunk_id: string
  version_id: string
  document_id: string
  source_id: string
}

export type CanonicalReadPort = {
  /** Localiza Document existente por workspace + Source. */
  findDocumentBySource(
    workspaceId: string,
    sourceId: string,
  ): Promise<ExtractedDocument | null>

  getDocument(documentId: string): Promise<ExtractedDocument | null>

  getVersion(versionId: string): Promise<ExtractedVersion | null>

  listVersionsByDocument(
    documentId: string,
  ): Promise<readonly ExtractedVersion[]>

  listChunksByVersion(versionId: string): Promise<readonly ExtractedChunk[]>

  /** Resolve trilha canônica; null se cadeia quebrada. */
  resolveTrail(input: {
    chunk_id: string
    version_id: string
    document_id: string
  }): Promise<CanonicalTrail | null>
}
