/**
 * knowledge_layer/intelligence/ports/public-types — DTOs internos do Intelligence Runtime.
 *
 * Contratos estruturais (PR-INT-01 … PR-INT-08). Sem Aggregates,
 * sem Rows físicas, sem Asset, sem Embedding/Index,
 * sem estado do aluno / LE / Mentor.
 *
 * Superfície pública de produto = `@/knowledge_layer` (reexport seletivo PR-INT-09).
 * Tipos de pipeline interno (normalize/extract/evaluate) não sobem à porta.
 */

import type { KlAssembledContextView } from './assembled-context.types'

/** Escopo estrutural — identidade; enforcement em PRs futuras. */
export type KlIntelligenceScope = {
  workspace_id: string
  scope: string | null
}

/** Kind de fato organizacional (Subject/Topic/Concept/Relation). */
export type KlOrganizationalEntityKind =
  | 'subject'
  | 'topic'
  | 'concept'
  | 'relation'

/** Endpoint tipado de Relation — nunca asset. */
export type KlRelationEndpointType =
  | 'subject'
  | 'topic'
  | 'concept'
  | 'document'
  | 'chunk'
  | 'collection'

/** View estrutural Subject — sem mastery / progresso do aluno. */
export type KlSubjectView = {
  subject_id: string
  workspace_id: string
  name: string
  status: 'active' | 'archived'
  scope: string | null
}

/** View estrutural Topic — sem mastery LE. */
export type KlTopicView = {
  topic_id: string
  subject_id: string
  name: string
  status: 'active' | 'merged' | 'archived'
  scope: string | null
}

/** View estrutural Concept — ≠ Chunk; sem Asset. */
export type KlConceptView = {
  concept_id: string
  workspace_id: string
  name: string
  status: 'active' | 'merged' | 'archived'
  scope: string | null
}

/** View estrutural Relation — fato tipado; nunca Asset. */
export type KlRelationView = {
  relation_id: string
  workspace_id: string
  relation_type: string
  source_entity_type: KlRelationEndpointType
  source_entity_id: string
  target_entity_type: KlRelationEndpointType
  target_entity_id: string
  confidence: number | null
  status: 'active' | 'invalidated' | 'archived'
  scope: string | null
}

/** Ref para resolveCurrent (fato organizacional atual). */
export type KlOrganizationalRef = {
  kind: KlOrganizationalEntityKind
  id: string
}

/** Resultado discriminado de resolveCurrent. */
export type KlOrganizationalCurrentView =
  | { kind: 'subject'; view: KlSubjectView }
  | { kind: 'topic'; view: KlTopicView }
  | { kind: 'concept'; view: KlConceptView }
  | { kind: 'relation'; view: KlRelationView }

export type KlCreateSubjectInput = {
  workspace_id: string
  name: string
  scope?: string | null
  metadata?: Record<string, unknown>
}

export type KlUpdateSubjectInput = {
  subject_id: string
  name?: string
  scope?: string | null
  metadata?: Record<string, unknown>
}

export type KlCreateTopicInput = {
  subject_id: string
  name: string
  scope?: string | null
  metadata?: Record<string, unknown>
}

export type KlUpdateTopicInput = {
  topic_id: string
  name?: string
  scope?: string | null
  metadata?: Record<string, unknown>
}

export type KlCreateConceptInput = {
  workspace_id: string
  name: string
  scope?: string | null
  metadata?: Record<string, unknown>
}

export type KlUpdateConceptInput = {
  concept_id: string
  name?: string
  scope?: string | null
  metadata?: Record<string, unknown>
}

export type KlCreateRelationInput = {
  workspace_id: string
  relation_type: string
  source_entity_type: KlRelationEndpointType
  source_entity_id: string
  target_entity_type: KlRelationEndpointType
  target_entity_id: string
  confidence?: number | null
  scope?: string | null
  metadata?: Record<string, unknown>
}

/**
 * Update de Relation.
 * Mudança de type / confidence / endpoints → invalidate + recreate (append-only).
 * Soft attrs (scope/metadata) mutam in-place enquanto active.
 */
export type KlUpdateRelationInput = {
  relation_id: string
  relation_type?: string
  source_entity_type?: KlRelationEndpointType
  source_entity_id?: string
  target_entity_type?: KlRelationEndpointType
  target_entity_id?: string
  confidence?: number | null
  scope?: string | null
  metadata?: Record<string, unknown>
}

export type KlObsoleteTopicInput = {
  topic_id: string
  /** Target ativo para merge (status → merged). */
  into_topic_id: string
}

export type KlObsoleteConceptInput = {
  concept_id: string
  /** Target ativo para merge (status → merged). */
  into_concept_id: string
}

/**
 * Entrada de Interpretation (Interpretation Need) — interpretar.
 * Consome Assembled Context (injetado ou via AssembledContextPort).
 */
export type KlInterpretationNeed = {
  intent: string
  scope: KlIntelligenceScope
  /** Contexto pré-montado (KS) — se ausente, AssembledContextPort.ensure. */
  assembled_context?: KlAssembledContextView
}

/** Conceito identificado estruturalmente a partir do Assembled Context. */
export type KlInterpretedConcept = {
  concept_key: string
  document_id: string
  version_id: string
  source_id: string | null
  chunk_ids: readonly string[]
  presentation_order: number
}

/** Relação organizacional/estrutural derivada do contexto montado. */
export type KlInterpretedRelation = {
  relation_key: string
  relation_type:
    | 'document_has_version'
    | 'version_has_chunk'
    | 'citation_anchors_chunk'
  source_entity_type: 'document' | 'version' | 'chunk' | 'citation'
  source_entity_id: string
  target_entity_type: 'document' | 'version' | 'chunk'
  target_entity_id: string
}

/** Referência canônica preservada do Assembled Context. */
export type KlInterpretedReference = {
  chunk_id: string
  version_id: string
  document_id: string
  source_id: string | null
}

/** Evidência estrutural (citação / chunk / grupo) — sem prioridade / ranking. */
export type KlStructuralEvidence = {
  evidence_key: string
  kind: 'citation' | 'chunk' | 'document_group'
  chunk_id: string | null
  version_id: string
  document_id: string
  source_id: string | null
  presentation_order: number
  structural_score: number | null
}

/** Assembled Context normalizado (estável, determinístico). */
export type KlNormalizedAssembledContext = {
  items: readonly KlInterpretedReference[]
  references: readonly KlInterpretedReference[]
  documents: readonly {
    document_id: string
    version_id: string
    source_id: string | null
    chunk_ids: readonly string[]
    presentation_order: number
  }[]
  versions: readonly {
    version_id: string
    document_id: string
    source_id: string | null
  }[]
  chunks: readonly {
    chunk_id: string
    version_id: string
    document_id: string
    source_id: string | null
    presentation_order: number
    structural_score: number
  }[]
  citations: readonly {
    chunk_id: string
    version_id: string
    document_id: string
    source_id: string | null
    presentation_order: number
  }[]
  scope: KlIntelligenceScope
  consumer_profile: string | null
  empty: boolean
  metadata: Readonly<Record<string, unknown>>
}

/** Conhecimento estrutural extraído — estágio intermediário. */
export type KlExtractedKnowledge = {
  concepts: readonly KlInterpretedConcept[]
  relations: readonly KlInterpretedRelation[]
  references: readonly KlInterpretedReference[]
  evidence: readonly KlStructuralEvidence[]
  scope: KlIntelligenceScope
  empty: boolean
  source_metadata: Readonly<Record<string, unknown>>
}

/**
 * Pacote efêmero Interpretation View — sem tabela, sem projeção bruta.
 * Conceitos · relações · refs canônicas · evidências estruturais · metadados.
 * Sem Signals · sem prioridade · sem recomendações · sem síntese por IA.
 */
export type KlInterpretationView = {
  concepts: readonly KlInterpretedConcept[]
  relations: readonly KlInterpretedRelation[]
  references: readonly KlInterpretedReference[]
  evidence: readonly KlStructuralEvidence[]
  scope: KlIntelligenceScope
  empty: boolean
  metadata: Readonly<Record<string, unknown>>
}

/**
 * Tipos estruturais de recomendação (REC.OUTCOME).
 * Sem linguagem natural · sem pedagogia · sem execução LE.
 */
export type KlRecommendationType =
  | 'prioritize'
  | 'address_weakness'
  | 'reinforce'
  | 'follow_ranking'
  | 'improve_grounding'

/**
 * Códigos estruturais de fundamento — não prosa, não IA.
 */
export type KlRecommendationReason =
  | 'priority_signal'
  | 'weakness_missing_evidence'
  | 'weakness_missing_anchor'
  | 'weakness_ungrounded_reference'
  | 'weakness_sparse_relations'
  | 'review_signal'
  | 'ranking_signal'
  | 'confidence_low'
  | 'confidence_none'

/**
 * Item efêmero de Recommendation — vínculo a sinais + confiança estrutural.
 */
export type KlRecommendationItem = {
  recommendation_type: KlRecommendationType
  recommendation_reason: KlRecommendationReason
  supporting_signals: readonly string[]
  confidence: KlConfidenceBand
  metadata: Readonly<Record<string, unknown>>
}

/**
 * Avaliação estrutural intermediária do Signal Bundle (efêmera).
 * Produzida por evaluateSignals(); entrada de buildRecommendations().
 */
export type KlSignalEvaluation = {
  scope: KlIntelligenceScope
  empty: boolean
  priority_keys: readonly string[]
  weakness_keys: readonly string[]
  review_keys: readonly string[]
  ranking_keys: readonly string[]
  evidence_keys: readonly string[]
  confidence_band: KlConfidenceBand
  family_counts: Readonly<{
    evidence: number
    confidence: number
    ranking: number
    priority: number
    weakness: number
    review: number
  }>
  metadata: Readonly<Record<string, unknown>>
}

/**
 * Entrada de Recommendation (Recommendation Need).
 * Consome exclusivamente KlSignalBundleView — nunca Assembled Context.
 */
export type KlRecommendationNeed = {
  intent: string
  scope: KlIntelligenceScope
  /** Signal Bundle do Intelligence — única entrada legítima (R5 / INT-10). */
  signal_bundle: KlSignalBundleView
}

/**
 * Pacote efêmero Recommendation View / Recommendation Outcome — sem tabela.
 * Sem linguagem natural · sem IA · sem execução pedagógica.
 */
export type KlRecommendationView = {
  recommendations: readonly KlRecommendationItem[]
  scope: KlIntelligenceScope
  empty: boolean
  metadata: Readonly<Record<string, unknown>>
}

/** Estado operacional de Summary derivado (kl_intelligence.summary). */
export type KlSummaryStatus =
  | 'pending'
  | 'active'
  | 'superseded'
  | 'archived'
  | 'obsolete'

/** Estado operacional de Graph View derivado (kl_intelligence.graph_view). */
export type KlGraphViewStatus = 'pending' | 'active' | 'obsolete'

/** Kind de derivado Intelligence (Summary · Graph View). */
export type KlDerivedKind = 'summary' | 'graph_view'

/**
 * View estrutural Summary — derivado regenerável.
 * Sem texto sintético / IA; âncoras por identidade (citations/chunks).
 * Não substitui Document.
 */
export type KlSummaryView = {
  summary_id: string
  workspace_id: string
  scope: string | null
  generation: string | null
  status: KlSummaryStatus
  citation_anchor_ids: readonly string[]
  empty: boolean
  metadata: Readonly<Record<string, unknown>>
}

/**
 * View estrutural Graph View — derivado regenerável.
 * Sem payload bruto de grafo; relation_keys estruturais apenas.
 * Nunca aponta Asset; fato permanece em Relation.
 */
export type KlGraphView = {
  graph_view_id: string
  workspace_id: string
  scope: string | null
  generation: string | null
  status: KlGraphViewStatus
  relation_keys: readonly string[]
  empty: boolean
  metadata: Readonly<Record<string, unknown>>
}

/**
 * Entrada de buildSummary — consome exclusivamente Interpretation (+ Recommendation opcional).
 * Nunca Assembled Context / Search / kl_core / kl_search.
 */
export type KlBuildSummaryNeed = {
  workspace_id: string
  scope: string | null
  generation?: string | null
  interpretation: KlInterpretationView
  recommendation?: KlRecommendationView | null
}

/**
 * Entrada de buildGraphView — consome exclusivamente Interpretation (+ Recommendation opcional).
 * Nunca Assembled Context / Search / kl_core / kl_search.
 */
export type KlBuildGraphViewNeed = {
  workspace_id: string
  scope: string | null
  generation?: string | null
  interpretation: KlInterpretationView
  recommendation?: KlRecommendationView | null
}

/** Ativação exclusiva de derivado (summary | graph_view). */
export type KlDerivedActivateNeed = {
  kind: KlDerivedKind
  id: string
}

/** Obsolete de derivado (histórico preservado). */
export type KlDerivedObsoleteNeed = {
  kind: KlDerivedKind
  id: string
}

/**
 * Rebuild discriminado — novo pending → build → activate.
 * Preserva histórico append-only da projeção.
 */
export type KlDerivedRebuildNeed =
  | ({ kind: 'summary' } & KlBuildSummaryNeed)
  | ({ kind: 'graph_view' } & KlBuildGraphViewNeed)

/**
 * Signal estrutural — família tipada + âncoras.
 * Sem algoritmo; sem estado do aluno; sem Recommendation.
 */
export type KlSignalView = {
  signal_key: string
  signal_family: string
  scope: KlIntelligenceScope
  explanation: string | null
  empty: boolean
}

/** Bandas estruturais de confiança (não probabilidade de IA). */
export type KlConfidenceBand = 'none' | 'low' | 'medium' | 'high'

/** Evidence Signal estrutural — evidência do conhecimento (SIG.EVIDENCE). */
export type KlEvidenceView = {
  signal_key: string
  signal_family: 'SIG.EVIDENCE'
  scope: KlIntelligenceScope
  evidence_key: string
  kind: 'citation' | 'chunk' | 'document_group'
  anchors: readonly string[]
  presentation_order: number
  structural_score: number | null
  explanation: string | null
  empty: boolean
}

/** Confidence Signal estrutural — confiança de grounding (SIG.CONFIDENCE). */
export type KlConfidenceView = {
  signal_key: string
  signal_family: 'SIG.CONFIDENCE'
  scope: KlIntelligenceScope
  band: KlConfidenceBand
  concept_count: number
  relation_count: number
  reference_count: number
  evidence_count: number
  grounded: boolean
  explanation: string | null
  empty: boolean
}

/** Ranking Signal estrutural — ordem relativa de conhecimento (SIG.RANKING). */
export type KlRankingView = {
  signal_key: string
  signal_family: 'SIG.RANKING'
  scope: KlIntelligenceScope
  rank: number
  concept_key: string
  document_id: string
  version_id: string
  presentation_order: number
  explanation: string | null
  empty: boolean
}

/** Kinds estruturais de lacuna no conhecimento organizado (não diagnóstico de aluno). */
export type KlWeaknessKind =
  | 'missing_evidence'
  | 'missing_anchor'
  | 'ungrounded_reference'
  | 'sparse_relations'

/** Priority Signal estrutural — prioridade relativa do conhecimento (SIG.PRIORITY). */
export type KlPriorityView = {
  signal_key: string
  signal_family: 'SIG.PRIORITY'
  scope: KlIntelligenceScope
  priority_rank: number
  concept_key: string
  document_id: string
  version_id: string
  evidence_density: number
  presentation_order: number
  explanation: string | null
  empty: boolean
}

/** Weakness Signal estrutural — lacuna no conhecimento organizado (SIG.WEAKNESS). */
export type KlWeaknessView = {
  signal_key: string
  signal_family: 'SIG.WEAKNESS'
  scope: KlIntelligenceScope
  weakness_key: string
  kind: KlWeaknessKind
  anchors: readonly string[]
  concept_key: string | null
  explanation: string | null
  empty: boolean
}

/** Review Signal estrutural — reforço / revisão ancorada (SIG.REVIEW). */
export type KlReviewView = {
  signal_key: string
  signal_family: 'SIG.REVIEW'
  scope: KlIntelligenceScope
  review_key: string
  concept_key: string
  document_id: string
  version_id: string
  anchors: readonly string[]
  presentation_order: number
  explanation: string | null
  empty: boolean
}

/**
 * Pacote efêmero Signal Bundle — Families A + B.
 * Evidence · Confidence · Ranking · Priority · Weakness · Review.
 * Observações estruturais apenas. Sem Recommendation · Outcomes · IA.
 */
export type KlSignalBundleView = {
  evidence: readonly KlEvidenceView[]
  confidence: readonly KlConfidenceView[]
  ranking: readonly KlRankingView[]
  priority: readonly KlPriorityView[]
  weakness: readonly KlWeaknessView[]
  review: readonly KlReviewView[]
  scope: KlIntelligenceScope
  empty: boolean
  metadata: Readonly<Record<string, unknown>>
}

export const KL_INTELLIGENCE_CONTRACTS = {
  area: 'ports',
  phase: 'PR-INT-11' as const,
  status: 'intelligence-runtime-complete' as const,
  exposesAsset: false as const,
  exposesAggregates: false as const,
  exposesRepositories: false as const,
  exposesVectors: false as const,
  exposesIndexRows: false as const,
  /** Assembled Context é entrada interna — não sobe à superfície pública. */
  exposesAssembledContext: false as const,
  exposesLearningEngine: false as const,
  /** Organizational Knowledge Runtime (PR-INT-03). */
  organizational: true as const,
  /** Interpretation Core (PR-INT-04). */
  interpretation: true as const,
  /** Recommendation Runtime (PR-INT-07) — consome Signal Bundle only. */
  recommendation: true as const,
  /** Signal Families A — Evidence · Confidence · Ranking (PR-INT-05). */
  signalFamilies: true as const,
  /** Signal Families B — Priority · Weakness · Review (PR-INT-06). */
  signalFamiliesB: true as const,
  /** Derived Intelligence Lifecycle — Summary · Graph View (PR-INT-08). */
  derivedLifecycle: true as const,
} as const
