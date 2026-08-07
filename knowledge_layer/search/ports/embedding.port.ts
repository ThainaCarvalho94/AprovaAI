/**
 * knowledge_layer/search/ports/embedding.port — contrato Embedding (derivado).
 *
 * PR-SR-03: lifecycle regenerável em `kl_search`. Sem vetores na superfície.
 * Sem Search / Retrieval / Ranking.
 */

import type {
  KlEmbeddingRef,
  KlScheduleEmbeddingInput,
} from './public-types'

export type { KlScheduleEmbeddingInput }

export type EmbeddingServicePort = {
  /**
   * Consome o sinal de Freeze (VersionReady).
   * Pipeline de embedding só inicia após este sinal.
   */
  onFreeze(versionId: string): void

  /** Cria artefato derivado em `pending` (após Freeze). */
  scheduleEmbedding(input: KlScheduleEmbeddingInput): Promise<KlEmbeddingRef>

  /**
   * Gera embedding via EmbeddingProvider (placeholder nesta PR).
   * Permanece `pending` até activate.
   */
  generateEmbedding(embeddingId: string): Promise<KlEmbeddingRef>

  /**
   * Ativa embedding e obsoleta o active anterior do mesmo
   * (chunk_id, semantic_space).
   */
  activateEmbedding(embeddingId: string): Promise<KlEmbeddingRef>

  /** Marca embedding como `obsolete` (histórico preservado). */
  obsoleteEmbedding(embeddingId: string): Promise<KlEmbeddingRef>

  /**
   * Rebuild: novo pending → generate → activate.
   * Embedding anterior active vira obsolete (história intacta).
   */
  rebuildEmbedding(input: KlScheduleEmbeddingInput): Promise<KlEmbeddingRef>

  /**
   * Pipeline completo pós-Freeze: schedule → generate → activate.
   * Compatível com o contrato PR-SR-01.
   */
  ensureForChunk(
    chunkId: string,
    versionId: string,
    semanticSpace?: string | null,
  ): Promise<KlEmbeddingRef>

  /**
   * Alias estrutural PR-SR-01 → obsoleteEmbedding.
   * Mantido para composição existente.
   */
  obsolete(embeddingId: string): Promise<void>
}
