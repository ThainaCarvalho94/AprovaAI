/**
 * knowledge_layer/search/ports/public-types — DTOs internos do Search Runtime.
 *
 * Contratos estruturais (PR-SR-01 … PR-SR-06). Sem Aggregates,
 * sem Rows físicas, sem vetores de embedding, sem search_index payload, sem Asset.
 *
 * Superfície pública de produto = `@/knowledge_layer` (PR-SR-07).
 * Embedding / Index refs NÃO sobem à porta pública.
 */

/** Escopo de consumo — identidade estrutural; enforcement em PRs futuras. */
export type KlSearchScope = {
  workspace_id: string
  scope: string | null
}

/** Entrada de Search (Discovery Need) — localizar. */
export type KlDiscoveryNeed = {
  query: string
  scope: KlSearchScope
}

/** Entrada de Retrieval (Consumption Intent) — selecionar. */
export type KlRetrievalIntent = {
  need: string
  scope: KlSearchScope
  limit?: number
}

/**
 * Entrada de Context Assembly (Consumer Need) — organizar.
 * Consome exclusivamente um RetrievalSet já materializado.
 * Assembly não executa Locate nem Select.
 */
export type KlAssemblyNeed = {
  need: string
  scope: KlSearchScope
  /** Conjunto selecionado por Retrieval — entrada obrigatória. */
  retrieval_set: KlRetrievalSetView
  consumer_profile?: string
}

/**
 * Hit canônico resolvido — aponta Chunk publicado.
 * Nunca Embedding / Index / Asset como destino.
 */
export type KlCanonicalHitRef = {
  chunk_id: string
  version_id: string
  document_id: string
  source_id: string | null
}

/**
 * Origem estrutural da localização — nunca expõe tabelas kl_search.
 * Indica que o hit veio de índice/embedding ativos elegíveis.
 */
export type KlRetrievalOrigin = 'search_index_active'

/**
 * Item selecionado no Retrieval Set — referência canônica + score estrutural.
 * Sem payload textual montado (Assembly = PR-SR-06).
 */
export type KlRetrievalSelectedHit = {
  /** Referência canônica resolvida (Chunk → Version → Document → Source). */
  ref: KlCanonicalHitRef
  chunk_id: string
  version_id: string
  document_id: string
  /** Score estrutural (não semântico; sem IA). */
  structural_score: number
  origin: KlRetrievalOrigin
  metadata: Readonly<Record<string, unknown>>
}

/** Pacote efêmero Search Result — sem tabela, sem projeção bruta. */
export type KlSearchResultView = {
  hits: readonly KlCanonicalHitRef[]
  scope: KlSearchScope
  empty: boolean
}

/** Pacote efêmero Retrieval Set — seleção; não é Assembly nem IA. */
export type KlRetrievalSetView = {
  selected: readonly KlRetrievalSelectedHit[]
  scope: KlSearchScope
  empty: boolean
}

/**
 * Hit normalizado para Assembly — referência canônica + ordem de Retrieval.
 * Sem payload textual; sem recalcular score.
 */
export type KlNormalizedAssemblyHit = {
  ref: KlCanonicalHitRef
  chunk_id: string
  version_id: string
  document_id: string
  /** Índice de apresentação herdado do Retrieval Set (0-based). */
  retrieval_order: number
  structural_score: number
  origin: KlRetrievalOrigin
  from_retrieval_set: true
  metadata: Readonly<Record<string, unknown>>
}

/** Chunk organizado dentro de um documento/versão. */
export type KlAssembledChunkRef = {
  chunk_id: string
  version_id: string
  document_id: string
  source_id: string | null
  presentation_order: number
  structural_score: number
  origin: KlRetrievalOrigin
  from_retrieval_set: true
  metadata: Readonly<Record<string, unknown>>
}

/** Agrupamento por Document + Version — organização estrutural. */
export type KlAssembledDocumentGroup = {
  document_id: string
  version_id: string
  source_id: string | null
  chunks: readonly KlAssembledChunkRef[]
  /** Ordem do grupo na apresentação (primeira ocorrência no Retrieval). */
  presentation_order: number
}

/** Versão referenciada no contexto organizado. */
export type KlAssembledVersionRef = {
  version_id: string
  document_id: string
  source_id: string | null
}

/** Citação estrutural — âncora canônica + ordem; sem texto sintético. */
export type KlAssembledCitation = {
  chunk_id: string
  version_id: string
  document_id: string
  source_id: string | null
  presentation_order: number
  from_retrieval_set: true
  organization_role: 'context_ref'
  metadata: Readonly<Record<string, unknown>>
}

/**
 * Pacote efêmero Assembled Context — organização; não é seleção nem IA.
 * Contém apenas referências canônicas, citações, metadados estruturais
 * e ordem de apresentação. Sem resposta textual / síntese.
 */
export type KlAssembledContextView = {
  /** Referências canônicas na ordem de apresentação. */
  items: readonly KlCanonicalHitRef[]
  /** Alias explícito de referências canônicas (mesma ordem de items). */
  references: readonly KlCanonicalHitRef[]
  /** Documentos/versões agrupados com chunks ordenados. */
  documents: readonly KlAssembledDocumentGroup[]
  /** Versões distintas na ordem de primeira aparição. */
  versions: readonly KlAssembledVersionRef[]
  /** Chunks na ordem de apresentação. */
  chunks: readonly KlAssembledChunkRef[]
  /** Citações estruturais (rastreáveis até Source). */
  citations: readonly KlAssembledCitation[]
  scope: KlSearchScope
  consumer_profile: string | null
  empty: boolean
  /** Metadados estruturais de organização — nunca síntese. */
  metadata: Readonly<Record<string, unknown>>
}

/** Estado operacional do Embedding (KL-SR-01 §5) — sem vetor. */
export type KlEmbeddingStatus = 'pending' | 'active' | 'obsolete'

/**
 * Referência estrutural a Embedding — sem vector payload.
 * Persistência física: `kl_search.embedding` (PR-SR-02); lifecycle PR-SR-03.
 */
export type KlEmbeddingRef = {
  embedding_id: string
  chunk_id: string
  version_id: string
  semantic_space: string | null
  status: KlEmbeddingStatus
  model_ref: string | null
}

/** Estado operacional do Search Index (KL-SR-01 §6) — sem payload. */
export type KlSearchIndexStatus = 'pending' | 'active' | 'obsolete'

/** Tipo de visão conceitual — sem engine nesta PR. */
export type KlIndexViewType = 'lexical' | 'filtered' | 'structural'

/**
 * Referência estrutural a Search Index — sem payload de projeção.
 * Persistência física: PR-SR-02 (`kl_search.search_index`); lifecycle PR-SR-04.
 */
export type KlSearchIndexRef = {
  index_id: string
  workspace_id: string
  document_id: string
  version_id: string
  chunk_id: string | null
  scope: string | null
  view_type: KlIndexViewType
  index_generation: string | null
  status: KlSearchIndexStatus
  embedding_id: string
}

/** Entrada de scheduling / rebuild de Embedding (após Freeze). */
export type KlScheduleEmbeddingInput = {
  chunk_id: string
  version_id: string
  semantic_space?: string | null
}

/** Entrada de scheduling / rebuild de Search Index (após Embedding Active). */
export type KlScheduleIndexInput = {
  workspace_id: string
  document_id: string
  version_id: string
  chunk_id: string
  scope?: string | null
  view_type?: KlIndexViewType
  semantic_space?: string | null
}

export const KL_SEARCH_CONTRACTS = {
  area: 'ports',
  phase: 'PR-SR-09' as const,
  status: 'search-runtime-complete' as const,
  exposesAsset: false as const,
  exposesAggregates: false as const,
  exposesRepositories: false as const,
  exposesVectors: false as const,
  exposesIndexRows: false as const,
} as const
