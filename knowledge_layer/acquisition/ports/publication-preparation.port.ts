/**
 * knowledge_layer/acquisition/ports/publication-preparation.port
 *
 * Preparação estrutural pré-Publication (PR-KA-06).
 * NÃO autoriza disponibilidade. Acquire ≠ Publish (KA-01 §12 / KL-04.4).
 * Nunca publica · nunca indexa · nunca interpreta · nunca recomenda.
 */

import type { CanonicalTrail } from './canonical-read.port'
import type {
  ExtractedChunk,
  ExtractedDocument,
  ExtractedVersion,
  PublicationEligibilityView,
  PublicationPreparationIssue,
  PublicationPreparationNeed,
  PublicationPreparationResult,
  PublicationPreparationSummary,
} from './public-types'

/** Cadeia canônica validada (ou parcial em falha). */
export type CanonicalChainValidation = {
  source_id: string
  source_confirmed: boolean
  document: ExtractedDocument | null
  version: ExtractedVersion | null
  chunks: readonly ExtractedChunk[]
  trails: readonly CanonicalTrail[]
  chain_intact: boolean
  issues: readonly PublicationPreparationIssue[]
}

export type PublicationPreparationServicePort = {
  /**
   * Prepara handoff estrutural a partir de ready_for_publication_preparation.
   * Sucesso → publication_prepared → ready_for_publication.
   * Nunca publica.
   */
  preparePublication(
    need: PublicationPreparationNeed,
  ): Promise<PublicationPreparationResult>

  /**
   * Valida integridade da cadeia Source → Document → Version → Chunk(s).
   * Não avança o Job.
   */
  validateCanonicalChain(
    need: PublicationPreparationNeed,
  ): Promise<CanonicalChainValidation>

  /**
   * Avalia elegibilidade estrutural a partir da cadeia validada.
   * Não avança o Job. Não autoriza Publication.
   */
  evaluateEligibility(
    chain: CanonicalChainValidation,
  ): PublicationEligibilityView

  /** Compõe PublicationPreparationResult — somente estrutura. */
  buildPreparationResult(
    need: PublicationPreparationNeed,
    chain: CanonicalChainValidation,
    eligibility: PublicationEligibilityView,
    issues?: readonly PublicationPreparationIssue[],
    summary?: PublicationPreparationSummary,
  ): PublicationPreparationResult
}
