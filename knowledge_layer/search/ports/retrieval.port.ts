/**
 * knowledge_layer/search/ports/retrieval.port — contrato Retrieval Engine (Select).
 *
 * Capability KL-05.2 + passo Locate interno do Retrieval Engine (PR-SR-05).
 * SearchService.locate permanece NOT_WIRED (capability pública Search).
 * Não monta contexto (Assembly = PR-SR-06). Sem IA.
 */

import type {
  KlRetrievalIntent,
  KlRetrievalSelectedHit,
  KlRetrievalSetView,
} from './public-types'

/** Candidato localizado — pré-seleção; sem referência física de índice. */
export type KlLocatedCandidateView = {
  chunk_id: string
  version_id: string
  document_id: string
  structural_score: number
  origin: 'search_index_active'
  metadata: Readonly<Record<string, unknown>>
}

export type RetrievalServicePort = {
  /**
   * Localiza candidatos aptos a partir de Search Index Active (+ Embedding Active).
   * Consome apenas active; ignora pending/obsolete.
   * Não seleciona o conjunto final; não monta contexto.
   */
  locate(intent: KlRetrievalIntent): Promise<readonly KlLocatedCandidateView[]>

  /**
   * Seleciona o subconjunto adequado ao consumo (Locate → Select → RetrievalSet).
   * Resolve referências canônicas; não monta contexto; não gera resposta.
   */
  select(intent: KlRetrievalIntent): Promise<KlRetrievalSetView>

  /**
   * Resolve candidatos para referências canônicas.
   * Nunca retorna index_id / embedding_id como destino.
   */
  resolveCanonicalRefs(
    candidates: readonly KlLocatedCandidateView[],
  ): Promise<readonly KlRetrievalSelectedHit[]>

  /**
   * Materializa o pacote efêmero Retrieval Set.
   * Sem payload textual montado.
   */
  buildRetrievalSet(
    selected: readonly KlRetrievalSelectedHit[],
    scope: KlRetrievalIntent['scope'],
  ): KlRetrievalSetView
}
