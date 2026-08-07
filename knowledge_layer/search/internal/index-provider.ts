/**
 * knowledge_layer/search/internal/index-provider — contrato de indexação.
 *
 * PR-SR-04: abstração apenas. Nenhum indexador real, sem FTS, sem vetor,
 * sem engine externa. Extensão futura (lexical / filtrada / estrutural).
 */

export type IndexBuildInput = {
  search_index_id: string
  version_id: string
  document_id: string
  chunk_id: string | null
  workspace_id: string
  scope: string | null
  view_type: 'lexical' | 'filtered' | 'structural'
  embedding_id: string
  index_generation: string
}

/**
 * Resultado estrutural do build — sem payload de projeção.
 * Provider real (PR futura) preenche engine_ref; nunca expõe index row/payload.
 */
export type IndexBuildResult = {
  engine_ref: string
  metadata: Record<string, unknown>
}

/**
 * Contrato de indexador — único ponto de extensão para build de projeção.
 * Sem implementação nesta PR.
 */
export type IndexProvider = {
  build(input: IndexBuildInput): Promise<IndexBuildResult>
}
