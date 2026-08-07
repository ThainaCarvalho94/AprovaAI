/**
 * knowledge_layer/acquisition/ports/canonical-write.port — CanonicalWritePort.
 *
 * Escrita canônica estrutural (PR-KA-05).
 * Materializa Document / Version / Chunk via contratos públicos do KL.
 * Sem Aggregates Foundation, sem Repositories, sem SQL, sem publication.
 * Nunca congela Version ready; nunca autoriza disponibilidade.
 */

import type {
  ExtractedChunk,
  ExtractedDocument,
  ExtractedVersion,
} from './public-types'

export type CanonicalCreateDocumentInput = {
  document_id: string
  workspace_id: string
  source_id: string
  title: string
  document_type: string
  scope: string | null
}

export type CanonicalCreateVersionInput = {
  version_id: string
  document_id: string
  version_number: number
  content_hash: string | null
}

export type CanonicalCreateChunkInput = {
  chunk_id: string
  version_id: string
  document_id: string
  ordinal: number
  content_ref: string | null
  text: string | null
}

export type CanonicalWritePort = {
  createDocument(
    input: CanonicalCreateDocumentInput,
  ): Promise<ExtractedDocument>

  createVersion(input: CanonicalCreateVersionInput): Promise<ExtractedVersion>

  createChunks(
    chunks: readonly CanonicalCreateChunkInput[],
  ): Promise<readonly ExtractedChunk[]>

  /** Associa Version como current do Document (estrutural; sem freeze). */
  linkVersionAsCurrent(
    documentId: string,
    versionId: string,
  ): Promise<ExtractedDocument>
}
