/**
 * knowledge_layer/acquisition/ports/validation.port — ValidationPort.
 *
 * Admission / format policies estruturais (PR-KA-03).
 * Sem OCR, sem parsing, sem Search, sem SQL, sem alteração de conteúdo.
 */

import type {
  ValidationCheck,
  ValidationNeed,
  ValidationResult,
} from './public-types'

export type ValidationServicePort = {
  /**
   * Valida elegibilidade estrutural a partir de ready_for_validation.
   * Sucesso → validation_passed → ready_for_normalization.
   * Falha → validation_failed (terminal).
   */
  validate(need: ValidationNeed): Promise<ValidationResult>

  /** Check: source registrada. */
  validateSource(need: ValidationNeed): Promise<ValidationCheck>

  /** Check: channel permitido. */
  validateChannel(need: ValidationNeed): Promise<ValidationCheck>

  /** Check: metadata obrigatória. */
  validateMetadata(need: ValidationNeed): Promise<ValidationCheck>

  /** Check: formato suportado. */
  validateFormat(need: ValidationNeed): Promise<ValidationCheck>

  /** Compõe ValidationResult a partir de checks — somente estrutura. */
  buildValidationResult(
    need: ValidationNeed,
    checks: readonly ValidationCheck[],
  ): ValidationResult
}
