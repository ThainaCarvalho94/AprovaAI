/**
 * knowledge_layer/acquisition/ports/acquisition.port — contrato Acquisition.
 *
 * Orquestra lifecycle do Acquisition Job (PR-KA-02).
 * Sem upload, SQL, OCR, parsing, chunking ou Publish.
 */

import type { AcquisitionJobView, AcquisitionRequest } from './public-types'

export type AcquisitionServicePort = {
  /**
   * Registra aquisição: Source Registration → Job created → pending.
   * Nenhum processamento de conteúdo.
   */
  createJob(request: AcquisitionRequest): Promise<AcquisitionJobView>

  /** pending → accepted. */
  accept(jobId: string): Promise<AcquisitionJobView>

  /** pending → rejected. */
  reject(jobId: string, reason?: string | null): Promise<AcquisitionJobView>

  /**
   * accepted → ready_for_validation.
   * Handoff para Validation Runtime (PR-KA-03).
   */
  markReadyForValidation(jobId: string): Promise<AcquisitionJobView>

  /** Obtém view estrutural do Acquisition Job. */
  getJob(jobId: string): Promise<AcquisitionJobView>
}
