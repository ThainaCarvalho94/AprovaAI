/**
 * knowledge_layer/processing/ingestion-errors — erros do Ingestion Job (PR-KL-04).
 *
 * Oráculo: KL-04.1 §4 / §11. Sem I/O. Sem OCR / embeddings / Search.
 */

export type KlIngestionErrorCode =
  | 'JOB_TRANSITION_FORBIDDEN'
  | 'JOB_TERMINAL'
  | 'STAGE_ORDER_VIOLATION'
  | 'STAGE_SKIP_FORBIDDEN'
  | 'PIPELINE_INTERRUPTED'
  | 'PUBLICATION_BEFORE_FREEZE'
  | 'VERSION_PARTIAL_READY'
  | 'CUTOVER_BEFORE_FREEZE'
  | 'DERIVED_BEFORE_FREEZE'

export class KlIngestionError extends Error {
  readonly code: KlIngestionErrorCode

  constructor(code: KlIngestionErrorCode, message: string) {
    super(message)
    this.name = 'KlIngestionError'
    this.code = code
  }
}
