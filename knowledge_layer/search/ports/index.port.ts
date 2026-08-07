/**
 * knowledge_layer/search/ports/index.port — contrato Search Index (derivado).
 *
 * PR-SR-04: lifecycle regenerável em `kl_search`. Sem payload de índice.
 * Sem Search / Retrieval / Ranking.
 */

import type {
  KlScheduleIndexInput,
  KlSearchIndexRef,
} from './public-types'

export type { KlScheduleIndexInput }

export type IndexServicePort = {
  /**
   * Cria artefato derivado em `pending`.
   * Exige Embedding Active correspondente — nunca cria índice sem embedding.
   */
  scheduleIndex(input: KlScheduleIndexInput): Promise<KlSearchIndexRef>

  /**
   * Build estrutural da projeção (via contrato IndexProvider quando wired).
   * Permanece `pending` até activate. Sem engine real nesta PR.
   */
  buildIndex(indexId: string): Promise<KlSearchIndexRef>

  /**
   * Ativa índice e obsoleta o active anterior da mesma projeção
   * (version_id, view_type, scope, chunk_id).
   */
  activateIndex(indexId: string): Promise<KlSearchIndexRef>

  /** Marca índice como `obsolete` (histórico preservado). */
  obsoleteIndex(indexId: string): Promise<KlSearchIndexRef>

  /**
   * Rebuild: novo pending → build → activate.
   * Índice anterior active vira obsolete (história intacta).
   */
  rebuildIndex(input: KlScheduleIndexInput): Promise<KlSearchIndexRef>

  /**
   * Pipeline completo pós Embedding Active: schedule → build → activate.
   */
  ensureProjection(input: KlScheduleIndexInput): Promise<KlSearchIndexRef>

  /**
   * Rebuild de projeções para embeddings active da Version.
   * Alias estrutural PR-SR-01 → rebuildIndex por embedding active.
   */
  rebuildForVersion(versionId: string): Promise<KlSearchIndexRef>

  /**
   * Alias estrutural PR-SR-01 → obsoleteIndex.
   * Mantido para composição existente.
   */
  obsolete(indexId: string): Promise<void>
}
