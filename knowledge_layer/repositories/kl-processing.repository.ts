/**
 * knowledge_layer/repositories/kl-processing.repository — acesso operacional.
 *
 * PR-KL-02: estrutura mínima / ownership de schema.
 * PR-KL-04: contratos mínimos de Ingestion Job (persistir/recuperar).
 *
 * Sem queries analíticas. Sem consumers. Sem Search.
 * Applications NÃO importam este módulo (Boundary Freeze).
 */

import { KL_PROCESSING_STRUCTURES } from '../constants/schemas'
import type {
  KlIngestionJobSnapshot,
} from '../processing/ingestion-job.aggregate'
import type {
  KlIngestionJobRow,
  KlIngestionJobState,
} from '../types/persistence'

export type KlProcessingRepositoryHandles = {
  ingestion_job: KlIngestionJobRow
}

/**
 * Contratos mínimos — assinaturas para Storage operacional interno.
 * Sem implementação de I/O nesta PR (sem client SQL / queries).
 */
export type KlIngestionJobRepositoryContract = {
  /** Persiste Job aberto (`started`). */
  save(job: KlIngestionJobSnapshot): KlIngestionJobRow
  /** Recupera Job por id. */
  getById(ingestion_job_id: string): KlIngestionJobSnapshot | null
  /** Atualiza estado/progresso estrutural do Job. */
  update(job: KlIngestionJobSnapshot): KlIngestionJobRow
  /** Lista por Version (reprocessamento) — sem analytics. */
  listByVersion(version_id: string): KlIngestionJobSnapshot[]
}

export type KlProcessingRepositoryContracts = {
  ingestion_job: KlIngestionJobRepositoryContract
}

/**
 * Catálogo de operações contratadas (sem binding de I/O).
 */
export const KL_PROCESSING_REPOSITORY_CONTRACTS = {
  ingestion_job: ['save', 'getById', 'update', 'listByVersion'] as const,
} as const

/** Estados persistidos alinhados ao CHECK da migration. */
export const KL_INGESTION_JOB_PERSISTED_STATES: readonly KlIngestionJobState[] =
  ['started', 'processing', 'succeeded', 'failed'] as const

export const KL_PROCESSING_REPOSITORY = {
  schema: 'kl_processing' as const,
  class: 'operational' as const,
  structures: KL_PROCESSING_STRUCTURES,
  status: 'contracts' as const,
  phase: 'PR-KL-04' as const,
  /** Contratos tipados; sem client SQL / queries nesta PR. */
  operations: 'contracts' as const,
  contracts: KL_PROCESSING_REPOSITORY_CONTRACTS,
  exposesSearch: false as const,
  exposesPublicApi: false as const,
  exposesAnalytics: false as const,
} as const
