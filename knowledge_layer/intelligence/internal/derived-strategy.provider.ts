/**
 * knowledge_layer/intelligence/internal/derived-strategy.provider
 *
 * Contratos de estratégias futuras de Derived Intelligence (PR-INT-08).
 * Nenhum provider baseado em IA. Sem Learning Engine · sem Mentor AI.
 *
 * A implementação estrutural padrão vive em DerivedIntelligenceService;
 * este arquivo só reserva o ponto de extensão.
 */

import type {
  KlInterpretationView,
  KlRecommendationView,
} from '../ports/public-types'

/** Resultado estrutural de buildSummary — sem texto sintético / LLM. */
export type StructuralSummaryBuild = {
  citation_anchor_ids: readonly string[]
  metadata: Readonly<Record<string, unknown>>
}

/** Resultado estrutural de buildGraphView — sem payload de grafo bruto. */
export type StructuralGraphViewBuild = {
  relation_keys: readonly string[]
  metadata: Readonly<Record<string, unknown>>
}

/**
 * Contrato de estratégia estrutural de derivados.
 * Extensão futura — sem LLM, sem prompts, sem síntese em linguagem natural.
 */
export type DerivedStrategyProvider = {
  readonly strategy_id: string
  readonly kind: 'structural'
  /** Hook opcional — default StructuralDerivedStrategy é no-op. */
  buildSummary?(
    interpretation: KlInterpretationView,
    recommendation: KlRecommendationView | null,
  ): StructuralSummaryBuild
  /** Hook opcional — default StructuralDerivedStrategy é no-op. */
  buildGraphView?(
    interpretation: KlInterpretationView,
    recommendation: KlRecommendationView | null,
  ): StructuralGraphViewBuild
}

/**
 * Estratégia estrutural reservada — identidade apenas.
 * DerivedIntelligenceService aplica a lógica determinística; este provider
 * documenta o contrato de extensão sem introduzir IA.
 */
export function createStructuralDerivedStrategy(): DerivedStrategyProvider {
  return {
    strategy_id: 'structural-derived',
    kind: 'structural',
  }
}
