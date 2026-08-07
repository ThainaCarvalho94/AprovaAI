/**
 * knowledge_layer/intelligence/ports/signals.port — contrato Signals (SIG.* families).
 *
 * Consome exclusivamente KlInterpretationView.
 * Sem SQL, sem algoritmo de IA, sem estado do aluno, sem Recommendation.
 */

import type {
  KlConfidenceView,
  KlEvidenceView,
  KlInterpretationView,
  KlPriorityView,
  KlRankingView,
  KlReviewView,
  KlSignalBundleView,
  KlWeaknessView,
} from './public-types'

export type SignalsServicePort = {
  /** Deriva Evidence Signals (SIG.EVIDENCE) do Interpretation View. */
  buildEvidenceSignals(
    interpretation: KlInterpretationView,
  ): readonly KlEvidenceView[]

  /** Deriva Confidence Signals (SIG.CONFIDENCE) do Interpretation View. */
  buildConfidenceSignals(
    interpretation: KlInterpretationView,
  ): readonly KlConfidenceView[]

  /** Deriva Ranking Signals (SIG.RANKING) do Interpretation View. */
  buildRankingSignals(
    interpretation: KlInterpretationView,
  ): readonly KlRankingView[]

  /** Deriva Priority Signals (SIG.PRIORITY) do Interpretation View. */
  buildPrioritySignals(
    interpretation: KlInterpretationView,
  ): readonly KlPriorityView[]

  /** Deriva Weakness Signals (SIG.WEAKNESS) do Interpretation View. */
  buildWeaknessSignals(
    interpretation: KlInterpretationView,
  ): readonly KlWeaknessView[]

  /** Deriva Review Signals (SIG.REVIEW) do Interpretation View. */
  buildReviewSignals(
    interpretation: KlInterpretationView,
  ): readonly KlReviewView[]

  /**
   * Compõe KlSignalBundleView completo (Families A + B).
   * Artefato efêmero — não persiste Outcomes · sem Recommendation.
   */
  buildSignalBundle(interpretation: KlInterpretationView): KlSignalBundleView
}
