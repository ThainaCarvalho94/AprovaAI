/**
 * knowledge_layer/repositories/kl-publication.repository — contratos de elegibilidade.
 *
 * PR-KL-05: contratos mínimos de Publication Eligibility (sem queries, sem API pública).
 * NÃO implementa Publication Runtime nem Publication Record (KL-09).
 *
 * Applications NÃO importam este módulo (Boundary Freeze).
 */

import type {
  KlPublicationEligibilityContext,
  KlPublicationEligibilityDecision,
} from '../processing/publication-eligibility'
import type { KlIngestionJobSnapshot } from '../processing/ingestion-job.aggregate'

/**
 * Contratos mínimos — assinaturas internas de Storage / Administration.
 * Sem implementação de I/O nesta PR (sem client SQL / queries).
 */
export type KlPublicationEligibilityRepositoryContract = {
  /** Avalia elegibilidade contra invariantes — não publica. */
  evaluatePublicationEligibility(
    ctx: KlPublicationEligibilityContext,
  ): KlPublicationEligibilityDecision
  /** Predicado: publicationEligible === true. */
  isPublicationEligible(
    decisionOrCtx:
      | KlPublicationEligibilityDecision
      | KlPublicationEligibilityContext,
  ): boolean
  /**
   * Persiste flag operacional de elegibilidade no Job.
   * Não muta Version / current_version / publication_state canônico.
   */
  markPublicationEligibility(
    job: KlIngestionJobSnapshot,
    decision: KlPublicationEligibilityDecision,
  ): KlIngestionJobSnapshot
}

/**
 * Extensão reservada KL-09 — Publication Record opcional.
 * Contratos presentes apenas como ponto de extensão; não implementados.
 */
export type KlPublicationRecordExtensionContract = {
  readonly status: 'optional-deferred'
  readonly phase: 'KL-09'
  readonly implemented: false
  readonly constitutesPublication: false
  /**
   * Reservado: append-only audit trail.
   * Nunca constitui autorização de consumo sozinho (Pub12 / I10).
   */
  appendPublicationRecord?: never
}

export type KlPublicationRepositoryContracts = {
  eligibility: KlPublicationEligibilityRepositoryContract
  /** Sem binding — Record permanece inexistente até KL-09. */
  publication_record: KlPublicationRecordExtensionContract
}

export const KL_PUBLICATION_REPOSITORY_CONTRACTS = {
  eligibility: [
    'evaluatePublicationEligibility',
    'isPublicationEligible',
    'markPublicationEligibility',
  ] as const,
  publication_record: [] as const,
} as const

export const KL_PUBLICATION_REPOSITORY = {
  schema: null,
  class: 'availability-policy' as const,
  status: 'contracts' as const,
  phase: 'PR-KL-05' as const,
  operations: 'contracts' as const,
  contracts: KL_PUBLICATION_REPOSITORY_CONTRACTS,
  publishes: false as const,
  createsPublicationRecord: false as const,
  exposesSearch: false as const,
  exposesPublicApi: false as const,
  exposesAnalytics: false as const,
  exposesAsset: false as const,
  publicationRecord: {
    status: 'optional-deferred' as const,
    phase: 'KL-09' as const,
    implemented: false as const,
    constitutesPublication: false as const,
  },
} as const
