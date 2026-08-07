/**
 * knowledge_layer/intelligence/ports/derived.port — contrato Derived Intelligence.
 *
 * PR-INT-08: lifecycle regenerável Summary / Graph View em kl_intelligence.
 * Alias arquitetural: IntelligenceDerivedService (KL-INT-01 §7.5).
 * Consome exclusivamente KlInterpretationView · KlRecommendationView.
 * Sem Assembled Context · Search · kl_core · kl_search · Outcomes · IA.
 */

import type {
  KlBuildGraphViewNeed,
  KlBuildSummaryNeed,
  KlDerivedActivateNeed,
  KlDerivedObsoleteNeed,
  KlDerivedRebuildNeed,
  KlGraphView,
  KlSummaryView,
} from './public-types'

export type {
  KlBuildGraphViewNeed,
  KlBuildSummaryNeed,
  KlDerivedActivateNeed,
  KlDerivedObsoleteNeed,
  KlDerivedRebuildNeed,
  KlGraphView,
  KlSummaryView,
}

/**
 * DerivedIntelligenceService — lifecycle Summary · Graph View.
 * build → activate → obsolete · rebuild (append-only por projeção).
 */
export type DerivedIntelligenceServicePort = {
  /**
   * Constrói Summary derivado (pending) a partir de Interpretation (+ Recommendation opcional).
   * Sem texto sintético / IA.
   */
  buildSummary(need: KlBuildSummaryNeed): Promise<KlSummaryView>

  /**
   * Constrói Graph View derivado (pending) a partir de Interpretation (+ Recommendation opcional).
   * Sem payload de grafo bruto / Asset.
   */
  buildGraphView(need: KlBuildGraphViewNeed): Promise<KlGraphView>

  /**
   * Ativa o derivado e obsoleta o active anterior da mesma projeção.
   */
  activate(
    need: KlDerivedActivateNeed,
  ): Promise<KlSummaryView | KlGraphView>

  /** Marca derivado como obsolete (histórico preservado). */
  obsolete(
    need: KlDerivedObsoleteNeed,
  ): Promise<KlSummaryView | KlGraphView>

  /**
   * Rebuild: novo pending → build → activate.
   * Derivado anterior active vira obsolete (história intacta).
   */
  rebuild(
    need: KlDerivedRebuildNeed,
  ): Promise<KlSummaryView | KlGraphView>
}

/** Alias alinhado a KL-INT-01 §7.5 (IntelligenceDerivedService). */
export type IntelligenceDerivedServicePort = DerivedIntelligenceServicePort
