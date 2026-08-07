/**
 * knowledge_layer/search/ports/assembly.port — contrato Context Assembly (Organize).
 *
 * Capability KL-05.3 · PR-SR-06. Não busca, não seleciona, não executa IA.
 * Consome exclusivamente KlRetrievalSetView + CanonicalReadPort.
 * Nunca acessa Search Index nem Embedding diretamente.
 */

import type {
  KlAssembledContextView,
  KlAssembledDocumentGroup,
  KlAssemblyNeed,
  KlNormalizedAssemblyHit,
  KlRetrievalSetView,
} from './public-types'

export type ContextAssemblyServicePort = {
  /**
   * Organiza o Retrieval Set em contexto de consumo.
   * Fluxo: normalize → group → orderChunks → buildContext.
   * Não executa Locate/Select; não recalcula scores; não gera texto.
   */
  assemble(need: KlAssemblyNeed): Promise<KlAssembledContextView>

  /**
   * Valida o RetrievalSet e resolve trilhas canônicas (read-only).
   * Preserva ordem e scores estruturais do Retrieval.
   */
  normalize(
    set: KlRetrievalSetView,
  ): Promise<readonly KlNormalizedAssemblyHit[]>

  /**
   * Agrupa hits normalizados por Document + Version.
   * Ordem dos grupos = primeira aparição no Retrieval.
   */
  groupByDocument(
    hits: readonly KlNormalizedAssemblyHit[],
  ): readonly KlAssembledDocumentGroup[]

  /**
   * Ordena chunks para apresentação — preserva ordem do Retrieval.
   * Não ranqueia; não recalcula scores.
   */
  orderChunks(
    hits: readonly KlNormalizedAssemblyHit[],
  ): readonly KlNormalizedAssemblyHit[]

  /**
   * Materializa o pacote efêmero Assembled Context.
   * Sem resposta textual / síntese / IA.
   */
  buildContext(
    ordered: readonly KlNormalizedAssemblyHit[],
    groups: readonly KlAssembledDocumentGroup[],
    need: KlAssemblyNeed,
  ): KlAssembledContextView
}
