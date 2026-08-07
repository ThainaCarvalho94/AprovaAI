/**
 * knowledge_layer/search/internal/retrieval-strategy-provider — estratégias futuras.
 *
 * PR-SR-05: abstração apenas. Sem algoritmo semântico, sem ranking por IA,
 * sem BM25/vetor/hybrid. Extensão futura de políticas estruturais.
 */

/** Candidato localizado a partir de Search Index Active (+ Embedding Active). */
export type LocatedCandidate = {
  chunk_id: string
  version_id: string
  document_id: string
  workspace_id: string
  scope: string | null
  view_type: 'lexical' | 'filtered' | 'structural'
  index_generation: string | null
  embedding_id: string
  /** Score estrutural bruto (não semântico). */
  structural_score: number
  metadata: Record<string, unknown>
}

/**
 * Contrato de estratégia de localização/seleção estrutural.
 * Único ponto de extensão para políticas futuras — sem implementação semântica.
 */
export type RetrievalStrategyProvider = {
  /**
   * Atribui / ordena scores estruturais sobre candidatos já elegíveis.
   * Não consulta índices; não executa IA; não monta contexto.
   */
  applyStructuralScores(
    candidates: readonly LocatedCandidate[],
  ): readonly LocatedCandidate[]
}

/**
 * Estratégia estrutural padrão: ordem estável por (document, chunk, version)
 * e score decrescente por posição — sem semântica.
 */
export function createStructuralRetrievalStrategy(): RetrievalStrategyProvider {
  return {
    applyStructuralScores(candidates) {
      const ordered = [...candidates].sort((a, b) => {
        const byDoc = a.document_id.localeCompare(b.document_id)
        if (byDoc !== 0) return byDoc
        const byChunk = a.chunk_id.localeCompare(b.chunk_id)
        if (byChunk !== 0) return byChunk
        return a.version_id.localeCompare(b.version_id)
      })
      const n = ordered.length
      return ordered.map((c, i) => ({
        ...c,
        structural_score: n === 0 ? 0 : Number(((n - i) / n).toFixed(6)),
        metadata: { ...c.metadata },
      }))
    },
  }
}
