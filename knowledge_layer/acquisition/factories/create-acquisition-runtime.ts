/**
 * knowledge_layer/acquisition/factories — composição do Acquisition Runtime.
 *
 * PR-KA-06: compõe AcquisitionService + SourceService + ValidationService +
 * NormalizationService + ExtractionService + PublicationPreparationService
 * (stores/policies em memória).
 * Apenas compõe dependências. Sem regras de negócio. Sem SQL.
 * Sem upload físico. Sem OCR inteligente. Applications NÃO importam este diretório.
 */

import type { AcquisitionChannelPort } from '../ports/acquisition-channel.port'
import type { AcquisitionJobPort } from '../ports/acquisition-job.port'
import type { AcquisitionRuntimeServices } from '../ports'
import type { CanonicalReadPort } from '../ports/canonical-read.port'
import type { CanonicalWritePort } from '../ports/canonical-write.port'
import type { ExtractionPolicyPort } from '../ports/extraction-policy.port'
import type { NormalizationPolicyPort } from '../ports/normalization-policy.port'
import type { PublicationEligibilityPort } from '../ports/publication-eligibility.port'
import type { ValidationPolicyPort } from '../ports/validation-policy.port'
import { createStructuralAcquisitionChannelRegistry } from '../internal/in-memory-channel-registry'
import { createInMemoryCanonicalStore } from '../internal/in-memory-canonical-store'
import type { CanonicalStore } from '../internal/in-memory-canonical-store'
import { createInMemoryAcquisitionJobStore } from '../internal/in-memory-job-store'
import { createInMemoryAcquisitionSourceStore } from '../internal/in-memory-source-store'
import type { AcquisitionSourceStore } from '../internal/in-memory-source-store'
import { createStructuralExtractionPolicy } from '../internal/structural-extraction-policy'
import { createStructuralNormalizationPolicy } from '../internal/structural-normalization-policy'
import { createStructuralPublicationEligibility } from '../internal/structural-publication-eligibility'
import { createStructuralValidationPolicy } from '../internal/structural-validation-policy'
import {
  createAcquisitionService,
  createExtractionService,
  createNormalizationService,
  createPublicationPreparationService,
  createSourceService,
  createValidationService,
} from '../services'

/** Dependências opcionais — defaults em memória (sem I/O externo). */
export type AcquisitionRuntimeDeps = {
  jobs?: AcquisitionJobPort
  channels?: AcquisitionChannelPort
  sourceStore?: AcquisitionSourceStore
  validationPolicy?: ValidationPolicyPort
  normalizationPolicy?: NormalizationPolicyPort
  extractionPolicy?: ExtractionPolicyPort
  publicationEligibility?: PublicationEligibilityPort
  canonicalStore?: CanonicalStore
  canonicalRead?: CanonicalReadPort
  canonicalWrite?: CanonicalWritePort
  createId?: () => string
  now?: () => string
}

/**
 * Factory estrutural: compõe o bundle do Acquisition Runtime.
 * Acquisition + Source + Validation + Normalization + Extraction +
 * PublicationPreparation wired. Publication Runtime permanece fora.
 */
export function createAcquisitionRuntime(
  deps: AcquisitionRuntimeDeps = {},
): AcquisitionRuntimeServices {
  const jobs = deps.jobs ?? createInMemoryAcquisitionJobStore()
  const channels =
    deps.channels ?? createStructuralAcquisitionChannelRegistry()
  const sourceStore =
    deps.sourceStore ?? createInMemoryAcquisitionSourceStore()
  const validationPolicy =
    deps.validationPolicy ?? createStructuralValidationPolicy()
  const normalizationPolicy =
    deps.normalizationPolicy ?? createStructuralNormalizationPolicy()
  const extractionPolicy =
    deps.extractionPolicy ?? createStructuralExtractionPolicy()
  const publicationEligibility =
    deps.publicationEligibility ?? createStructuralPublicationEligibility()
  const canonicalStore =
    deps.canonicalStore ?? createInMemoryCanonicalStore()
  const canonicalRead = deps.canonicalRead ?? canonicalStore
  const canonicalWrite = deps.canonicalWrite ?? canonicalStore

  const source = createSourceService({
    sourceStore,
    channels,
    createId: deps.createId,
    now: deps.now,
  })

  const acquisition = createAcquisitionService({
    jobs,
    channels,
    source,
    createId: deps.createId,
    now: deps.now,
  })

  const validation = createValidationService({
    jobs,
    source,
    policy: validationPolicy,
    now: deps.now,
  })

  const normalization = createNormalizationService({
    jobs,
    policy: normalizationPolicy,
    now: deps.now,
  })

  const extraction = createExtractionService({
    jobs,
    source,
    policy: extractionPolicy,
    canonicalRead,
    canonicalWrite,
    createId: deps.createId,
    now: deps.now,
  })

  const publicationPreparation = createPublicationPreparationService({
    jobs,
    source,
    canonicalRead,
    eligibility: publicationEligibility,
    now: deps.now,
  })

  return {
    acquisition,
    source,
    validation,
    normalization,
    extraction,
    publicationPreparation,
    channels,
    jobs,
    canonicalRead,
    canonicalWrite,
  }
}
