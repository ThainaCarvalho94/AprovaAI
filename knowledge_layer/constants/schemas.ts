/**
 * knowledge_layer/constants/schemas — mapa físico KL-03.3
 * (PR-KL-02 / PR-SR-02 / PR-INT-02).
 *
 * Declarativo apenas. Sem runtime de banco.
 */

/** Schemas materializados na Foundation Runtime (Sprint 1 / PR-KL-02). */
export const KL_FOUNDATION_SCHEMAS = ['kl_core', 'kl_processing'] as const

/** Schemas materializados no Search Runtime (Sprint 2 / PR-SR-02). */
export const KL_SEARCH_SCHEMAS = ['kl_search'] as const

/** Schemas materializados no Intelligence Runtime (Sprint 3 / PR-INT-02). */
export const KL_INTELLIGENCE_SCHEMAS = ['kl_intelligence'] as const

/** Schemas previstos em KL-03.3 mas ainda fora de escopo. */
export const KL_DEFERRED_SCHEMAS = [
  'kl_publication',
  'kl_admin',
] as const

/**
 * Schemas que a migration da Foundation (PR-KL-02) não pode criar.
 * Inclui `kl_search` (PR-SR-02) e `kl_intelligence` (PR-INT-02) — migrations próprias.
 */
export const KL_FORBIDDEN_SCHEMAS = [
  'kl_search',
  'kl_intelligence',
  ...KL_DEFERRED_SCHEMAS,
  'kl_cache',
] as const

/** Estruturas canônicas em kl_core (KL-03.3 §3). */
export const KL_CORE_STRUCTURES = [
  'workspace',
  'source',
  'document',
  'version',
  'asset',
  'chunk',
] as const

/** Estruturas operacionais em kl_processing (KL-03.3 §3). */
export const KL_PROCESSING_STRUCTURES = ['ingestion_job'] as const

/** Estruturas derivadas de recuperação em kl_search (KL-03.3 §7.7–7.8). */
export const KL_SEARCH_STRUCTURES = ['embedding', 'search_index'] as const

/**
 * Estruturas canônicas organizacionais em kl_intelligence (KL-03.3 §7.12).
 * Não são verdade de conteúdo de kl_core.
 */
export const KL_INTELLIGENCE_ORG_STRUCTURES = [
  'subject',
  'topic',
  'concept',
  'relation',
] as const

/** Estruturas derivadas de inteligência em kl_intelligence (KL-03.3 §7.9–7.10). */
export const KL_INTELLIGENCE_DERIVED_STRUCTURES = [
  'summary',
  'graph_view',
] as const

/** Todas as estruturas físicas de kl_intelligence (KL-03.3 §3). */
export const KL_INTELLIGENCE_STRUCTURES = [
  ...KL_INTELLIGENCE_ORG_STRUCTURES,
  ...KL_INTELLIGENCE_DERIVED_STRUCTURES,
] as const

/** Estruturas derivadas — nunca em kl_core. */
export const KL_DERIVED_STRUCTURES = [
  ...KL_SEARCH_STRUCTURES,
  ...KL_INTELLIGENCE_DERIVED_STRUCTURES,
] as const

/** Entidades canônicas de conteúdo — proibidas em kl_search / kl_intelligence. */
export const KL_CANONICAL_DOMAIN_ENTITIES = [
  'document',
  'version',
  'chunk',
  'source',
  'workspace',
  'asset',
] as const

/** Estruturas efêmeras / proibidas — Outcomes, Signals, Recommendation (INT-07). */
export const KL_INTELLIGENCE_FORBIDDEN_STRUCTURES = [
  'outcome',
  'intelligence_outcome',
  'recommendation_outcome',
  'signal',
  'ranking',
  'ranking_view',
  'recommendation',
  'embedding',
  'search_index',
] as const

export type KlFoundationSchema = (typeof KL_FOUNDATION_SCHEMAS)[number]
export type KlSearchSchema = (typeof KL_SEARCH_SCHEMAS)[number]
export type KlIntelligenceSchema = (typeof KL_INTELLIGENCE_SCHEMAS)[number]
export type KlCoreStructure = (typeof KL_CORE_STRUCTURES)[number]
export type KlProcessingStructure = (typeof KL_PROCESSING_STRUCTURES)[number]
export type KlSearchStructure = (typeof KL_SEARCH_STRUCTURES)[number]
export type KlIntelligenceOrgStructure =
  (typeof KL_INTELLIGENCE_ORG_STRUCTURES)[number]
export type KlIntelligenceDerivedStructure =
  (typeof KL_INTELLIGENCE_DERIVED_STRUCTURES)[number]
export type KlIntelligenceStructure =
  (typeof KL_INTELLIGENCE_STRUCTURES)[number]
