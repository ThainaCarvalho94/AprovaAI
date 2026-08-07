/**
 * knowledge_layer/intelligence/ports/assembled-context.types
 *
 * Shape estrutural do Assembled Context consumido pelo Intelligence Runtime.
 * Anti-corruption: tipagem local — sem import de search/** (INT-01…05 / G7).
 * Estruturalmente compatível com KlAssembledContextView do Search Runtime.
 */

/** Escopo estrutural (mesma forma de KlIntelligenceScope / Search Scope). */
export type KlAssembledContextScope = {
  workspace_id: string
  scope: string | null
}

/** Hit canônico resolvido — aponta Chunk publicado. */
export type KlAssembledCanonicalHitRef = {
  chunk_id: string
  version_id: string
  document_id: string
  source_id: string | null
}

/** Chunk organizado dentro de um documento/versão. */
export type KlAssembledChunkRef = {
  chunk_id: string
  version_id: string
  document_id: string
  source_id: string | null
  presentation_order: number
  structural_score: number
  origin: 'search_index_active'
  from_retrieval_set: true
  metadata: Readonly<Record<string, unknown>>
}

/** Agrupamento por Document + Version. */
export type KlAssembledDocumentGroup = {
  document_id: string
  version_id: string
  source_id: string | null
  chunks: readonly KlAssembledChunkRef[]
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
 * Pacote efêmero Assembled Context — única entrada de Interpretation.
 * Sem Locate / Select / Embedding / Index / síntese.
 */
export type KlAssembledContextView = {
  items: readonly KlAssembledCanonicalHitRef[]
  references: readonly KlAssembledCanonicalHitRef[]
  documents: readonly KlAssembledDocumentGroup[]
  versions: readonly KlAssembledVersionRef[]
  chunks: readonly KlAssembledChunkRef[]
  citations: readonly KlAssembledCitation[]
  scope: KlAssembledContextScope
  consumer_profile: string | null
  empty: boolean
  metadata: Readonly<Record<string, unknown>>
}
