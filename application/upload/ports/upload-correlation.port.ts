/**
 * UploadCorrelationPort — correlação operacional (PR-DOC-05).
 *
 * upload_id → file_ref → import_id → acquisition_job_id → source_id → document_id
 * Histórico append-only. Sem verdade paralela. Sem mutar Knowledge.
 */

import type {
  KnowledgeCorrelation,
  KnowledgeCorrelationInput,
  UploadCorrelation,
} from './public-types'

export type UploadCorrelationPort = {
  /** Projeta correlação estrutural (KnowledgeCorrelation). */
  getCorrelation(uploadId: string): Promise<KnowledgeCorrelation>

  /** Alias oficial PR-DOC-05. */
  resolveCorrelation(uploadId: string): Promise<KnowledgeCorrelation>

  /**
   * Correlaciona upload com file_ref / Import / Acquisition.
   * Append-only no histórico.
   */
  correlate(input: KnowledgeCorrelationInput): Promise<KnowledgeCorrelation>

  /** Visão compatível (campos legados import_ref / acquisition_job_ref). */
  toLegacyView(correlation: KnowledgeCorrelation): UploadCorrelation

  getPortStatus(): {
    correlation: true
    wired: true
    handoff: true
    phase: 'PR-DOC-06'
  }
}
