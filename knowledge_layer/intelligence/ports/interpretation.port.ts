/**
 * knowledge_layer/intelligence/ports/interpretation.port — InterpretationService.
 *
 * Capability Interpret (PR-INT-04). Consome exclusivamente Assembled Context.
 * Sem Signals · sem Recommendation · sem Ranking · sem IA.
 */

import type { KlAssembledContextView } from './assembled-context.types'
import type {
  KlExtractedKnowledge,
  KlInterpretationNeed,
  KlInterpretationView,
  KlNormalizedAssembledContext,
} from './public-types'

/**
 * Interpretation Core — interpreta e estrutura; não decide / recomenda / prioriza.
 */
export type InterpretationServicePort = {
  /**
   * Pipeline: ensure/use Assembled Context → normalize → extract → build.
   */
  interpret(need: KlInterpretationNeed): Promise<KlInterpretationView>

  /** Normaliza Assembled Context em forma estável e determinística. */
  normalize(context: KlAssembledContextView): KlNormalizedAssembledContext

  /** Extrai conceitos, relações, refs e evidências estruturais. */
  extractKnowledge(
    normalized: KlNormalizedAssembledContext,
  ): KlExtractedKnowledge

  /** Monta KlInterpretationView a partir do conhecimento extraído. */
  buildInterpretation(
    extracted: KlExtractedKnowledge,
    need: KlInterpretationNeed,
  ): KlInterpretationView
}
