/**
 * knowledge_layer/intelligence/ports/evidence.port — contrato Learning Evidence (SIG.EVIDENCE).
 *
 * Consome exclusivamente KlInterpretationView.
 * Sem SQL, sem estado do aluno / LE.
 */

import type { KlEvidenceView, KlInterpretationView } from './public-types'

export type EvidenceServicePort = {
  /**
   * Emite Evidence Signals do conhecimento.
   * Wiring = PR-INT-05 (facade de SignalsService.buildEvidenceSignals).
   */
  evidence(
    interpretation: KlInterpretationView,
  ): Promise<readonly KlEvidenceView[]>
}
