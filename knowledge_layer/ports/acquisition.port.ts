/**
 * knowledge_layer/ports/acquisition.port — contrato público Acquisition (PR-KA-07…08).
 *
 * Superfície thin. Implementação permanece no Acquisition Runtime.
 * Sem upload, OCR, Publication Runtime, Search ou Intelligence.
 */

import type {
  AcquisitionJobView,
  AcquisitionRequest,
  ExtractionNeed,
  ExtractionResult,
  NormalizationNeed,
  NormalizationResult,
  PublicationPreparationNeed,
  PublicationPreparationResult,
  RegisteredSource,
  RegisterSourceInput,
  ValidationNeed,
  ValidationResult,
} from './public-types'

export type AcquisitionServicePort = {
  /** Registra aquisição: Source → Job created → pending. */
  createJob(request: AcquisitionRequest): Promise<AcquisitionJobView>

  /** Registra Source estruturalmente — sem bytes / path / storage. */
  registerSource(input: RegisterSourceInput): Promise<RegisteredSource>

  /**
   * Resolve Job por id (leitura exclusiva).
   * Nunca muta estado; nunca executa Validation/Normalization/Extraction/Preparation.
   */
  resolveJob(jobId: string): Promise<AcquisitionJobView>

  /** Valida elegibilidade estrutural (admission). */
  validate(need: ValidationNeed): Promise<ValidationResult>

  /** Normaliza representação interna estrutural. */
  normalize(need: NormalizationNeed): Promise<NormalizationResult>

  /** Extrai artefatos canônicos Source → Document → Version → Chunk. */
  extract(need: ExtractionNeed): Promise<ExtractionResult>

  /**
   * Prepara handoff estrutural pré-Publication.
   * Nunca publica (Acquire ≠ Publish).
   */
  preparePublication(
    need: PublicationPreparationNeed,
  ): Promise<PublicationPreparationResult>
}
