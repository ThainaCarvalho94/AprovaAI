/**
 * knowledge_layer/intelligence/services/evidence.service — EvidenceService (SIG.EVIDENCE).
 *
 * PR-INT-05: facade fina de SignalsService.buildEvidenceSignals.
 * Consome exclusivamente KlInterpretationView. Sem estado do aluno / LE.
 */

import type { EvidenceServicePort } from '../ports/evidence.port'
import type { SignalsServicePort } from '../ports/signals.port'
import type {
  KlEvidenceView,
  KlInterpretationView,
} from '../ports/public-types'

export type EvidenceServiceDeps = {
  signals: SignalsServicePort
}

export function createEvidenceService(
  deps: EvidenceServiceDeps,
): EvidenceServicePort {
  return {
    async evidence(
      interpretation: KlInterpretationView,
    ): Promise<readonly KlEvidenceView[]> {
      return deps.signals.buildEvidenceSignals(interpretation)
    },
  }
}
