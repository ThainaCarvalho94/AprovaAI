/**
 * knowledge_layer/processing/pipeline-stages — etapas canônicas do pipeline (PR-KL-04).
 *
 * Oráculo: KL-04.1 §3 / §6. Ordem obrigatória e imutável nesta PR.
 * Cada etapa é placeholder estrutural — sem OCR, IA, embedding ou I/O real.
 */

/** Etapas oficiais (KL-04.1), na ordem obrigatória. */
export const KL_PIPELINE_STAGES = [
  'source_reception',
  'job_registration',
  'source_validation',
  'document_resolve',
  'version_create',
  'content_extraction',
  'chunk_persist',
  'integrity_validation',
  'freeze',
  'cutover',
  'derived_artifacts',
  'publication',
  'job_close',
] as const

export type KlPipelineStage = (typeof KL_PIPELINE_STAGES)[number]

/** Índice 0-based na sequência canônica. */
export function stageIndex(stage: KlPipelineStage): number {
  return KL_PIPELINE_STAGES.indexOf(stage)
}

export function isPipelineStage(value: string): value is KlPipelineStage {
  return (KL_PIPELINE_STAGES as readonly string[]).includes(value)
}

/** Próxima etapa obrigatória após `stage`, ou null se terminal da sequência. */
export function nextStage(
  stage: KlPipelineStage,
): KlPipelineStage | null {
  const i = stageIndex(stage)
  if (i < 0 || i >= KL_PIPELINE_STAGES.length - 1) return null
  return KL_PIPELINE_STAGES[i + 1]!
}

/** Etapas que exigem Freeze já concluído (KL-04.1 ordenação crítica). */
export const KL_STAGES_REQUIRING_FREEZE: readonly KlPipelineStage[] = [
  'cutover',
  'derived_artifacts',
  'publication',
] as const

/** Etapa a partir da qual a Version pode estar `ready`. */
export const KL_FREEZE_STAGE: KlPipelineStage = 'freeze'

/** Etapa de elegibilidade de publicação (PR-KL-05 — sem Publication Runtime). */
export const KL_PUBLICATION_STAGE: KlPipelineStage = 'publication'

export type KlStagePlaceholderResult = {
  stage: KlPipelineStage
  status: 'noop'
  /** Sem processamento real nesta PR. */
  realWork: false
}

/** Placeholder determinístico — nenhuma lógica de domínio canônico. */
export function runStagePlaceholder(
  stage: KlPipelineStage,
): KlStagePlaceholderResult {
  return { stage, status: 'noop', realWork: false }
}

export const KL_PIPELINE = {
  stages: KL_PIPELINE_STAGES,
  freezeStage: KL_FREEZE_STAGE,
  publicationStage: KL_PUBLICATION_STAGE,
  structuralOnly: true as const,
  realProcessing: false as const,
} as const
