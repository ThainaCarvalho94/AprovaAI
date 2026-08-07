/**
 * knowledge_layer/acquisition/ports/extraction.port — ExtractionPort.
 *
 * Extração estrutural (PR-KA-05): Source → Document → Version → Chunk.
 * Sem OCR inteligente, sem IA, sem embeddings, sem publication, sem Search.
 * Materializa artefatos canônicos via CanonicalRead/Write — sem bypass.
 */

import type {
  ExtractedChunk,
  ExtractedDocument,
  ExtractedVersion,
  ExtractionIssue,
  ExtractionNeed,
  ExtractionResult,
  ExtractionSummary,
  RegisteredSource,
} from './public-types'

export type ExtractionServicePort = {
  /**
   * Extrai artefatos canônicos a partir de ready_for_extraction.
   * Sucesso → extracted → ready_for_publication_preparation.
   */
  extract(need: ExtractionNeed): Promise<ExtractionResult>

  /**
   * Resolve Document existente por Source ou cria novo (estrutural).
   * Não avança o Job.
   */
  resolveDocument(
    need: ExtractionNeed,
    source: RegisteredSource,
  ): Promise<ExtractedDocument>

  /**
   * Cria Version draft/processing sob o Document.
   * Não avança o Job. Nunca muta Version ready.
   */
  createVersion(
    need: ExtractionNeed,
    document: ExtractedDocument,
  ): Promise<ExtractedVersion>

  /**
   * Gera Chunk(s) estruturais da Version.
   * Sem OCR inteligente; sem embeddings; sem interpretação.
   */
  buildChunks(
    need: ExtractionNeed,
    version: ExtractedVersion,
  ): Promise<readonly ExtractedChunk[]>

  /** Compõe ExtractionResult — somente estrutura. */
  buildExtractionResult(
    need: ExtractionNeed,
    sourceId: string,
    document: ExtractedDocument,
    version: ExtractedVersion,
    chunks: readonly ExtractedChunk[],
    issues?: readonly ExtractionIssue[],
    summary?: ExtractionSummary,
  ): ExtractionResult
}
