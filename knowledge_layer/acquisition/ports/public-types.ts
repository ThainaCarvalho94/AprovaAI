/**
 * knowledge_layer/acquisition/ports/public-types — DTOs estruturais (PR-KA-06).
 *
 * Contratos de identidade / necessidade / view do Acquisition + Validation +
 * Normalization + Extraction + Publication Preparation Runtime.
 * Sem Aggregates Foundation, sem Repositories, sem SQL, sem Asset físico,
 * sem upload/OCR inteligente/embeddings/publicação/Search/Intelligence.
 * Publication Preparation responde apenas: "pode ser publicado?" —
 * nunca publica, nunca indexa, nunca interpreta.
 */

/** Escopo estrutural de um pedido de aquisição. */
export type AcquisitionScope = {
  workspace_id: string
  user_id: string | null
  scope: string | null
}

/** Classificação oficial de fonte (KA-01 §4). */
export type SourceKind = 'official' | 'personal' | 'imported' | 'connector'

/**
 * Canais de entrada estruturais (PR-KA-02).
 * Identidade de canal apenas — sem I/O, sem storage, sem upload físico.
 */
export type AcquisitionChannel = 'manual' | 'drag_drop' | 'batch' | 'connector'

/** Canais estruturais registrados nesta fase. */
export const ACQUISITION_INTAKE_CHANNELS = [
  'manual',
  'drag_drop',
  'batch',
  'connector',
] as const satisfies readonly AcquisitionChannel[]

/** Descritor estrutural de Source — nunca Asset / bytes / path. */
export type SourceDescriptor = {
  kind: SourceKind
  label: string | null
  external_ref: string | null
}

/** Source registrada no intake — sem bytes / path / storage. */
export type RegisteredSource = {
  source_id: string
  kind: SourceKind
  label: string | null
  external_ref: string | null
  channel: AcquisitionChannel
  scope: AcquisitionScope
  registered_at: string
}

/** Pedido estrutural de aquisição (entrada do boundary). */
export type AcquisitionRequest = {
  intent: string
  channel: AcquisitionChannel
  scope: AcquisitionScope
  source: SourceDescriptor
  format_hint: string | null
}

/**
 * Estados do Acquisition Job (PR-KA-02 … PR-KA-06).
 *
 * created → pending → accepted | rejected
 * accepted → ready_for_validation
 * ready_for_validation → validation_passed | validation_failed
 * validation_passed → ready_for_normalization
 * ready_for_normalization → normalized → ready_for_extraction
 * ready_for_extraction → extracted → ready_for_publication_preparation
 * ready_for_publication_preparation → publication_prepared → ready_for_publication
 *
 * Terminal nesta PR: rejected | validation_failed | ready_for_publication.
 * Publication Preparation nunca publica.
 */
export type AcquisitionJobState =
  | 'created'
  | 'pending'
  | 'accepted'
  | 'rejected'
  | 'ready_for_validation'
  | 'validation_passed'
  | 'validation_failed'
  | 'ready_for_normalization'
  | 'normalized'
  | 'ready_for_extraction'
  | 'extracted'
  | 'ready_for_publication_preparation'
  | 'publication_prepared'
  | 'ready_for_publication'

/** Entrada append-only do histórico do Job. */
export type AcquisitionJobHistoryEntry = {
  state: AcquisitionJobState
  at: string
  reason: string | null
}

/** Histórico preservado (append-only). */
export type AcquisitionJobHistory = readonly AcquisitionJobHistoryEntry[]

/** View estrutural do Acquisition Job. */
export type AcquisitionJobView = {
  job_id: string
  state: AcquisitionJobState
  channel: AcquisitionChannel
  source_id: string
  source: RegisteredSource
  scope: AcquisitionScope
  format_hint: string | null
  history: AcquisitionJobHistory
  reason: string | null
  metadata: {
    wired: true
    phase: 'PR-KA-06'
    status: 'publication-preparation-runtime'
    processing: false
    publication: false
    validation: true
    normalization: true
    extraction: true
    publicationPreparation: true
  }
}

// ── Validation Runtime DTOs (PR-KA-03) ──────────────────────────────────────

/** Identificadores estruturais de verificação. */
export type ValidationCheckId =
  | 'source_registered'
  | 'acquisition_accepted'
  | 'channel_allowed'
  | 'metadata_required'
  | 'format_supported'
  | 'file_referenced'
  | 'checksum_available'
  | 'size_allowed'

/** Status de um check individual. */
export type ValidationCheckOutcome = 'passed' | 'failed' | 'placeholder'

/** Verificação estrutural independente. */
export type ValidationCheck = {
  id: ValidationCheckId
  outcome: ValidationCheckOutcome
  message: string | null
}

/** Issue estrutural — nunca interpretação de conteúdo. */
export type ValidationIssue = {
  check_id: ValidationCheckId
  code: string
  message: string
}

/** Status agregado da validação. */
export type ValidationStatus = 'passed' | 'failed'

/** Sumário estrutural dos checks. */
export type ValidationSummary = {
  total_checks: number
  passed: number
  failed: number
  placeholders: number
}

/**
 * Necessidade estrutural de validação.
 * Referências apenas — sem bytes, sem OCR, sem parsing.
 */
export type ValidationNeed = {
  job_id: string
  /** Referência estrutural a arquivo — sem I/O. */
  file_ref: string | null
  /** Checksum estrutural — placeholder nesta PR. */
  checksum: string | null
  /** Tamanho declarado — placeholder nesta PR. */
  size_bytes: number | null
}

/**
 * Resultado estrutural de validação / admission.
 * Responde apenas: "este conteúdo pode continuar?"
 * Nunca altera conteúdo; nunca publica.
 */
export type ValidationResult = {
  job_id: string
  status: ValidationStatus
  accepted: boolean
  checks: readonly ValidationCheck[]
  issues: readonly ValidationIssue[]
  summary: ValidationSummary
  next_state: 'ready_for_normalization' | 'validation_failed'
  reasons: readonly string[]
  metadata: {
    wired: true
    phase: 'PR-KA-06'
    status: 'publication-preparation-runtime'
    ocr: false
    processing: false
    normalization: true
    publication: false
  }
}

// ── Normalization Runtime DTOs (PR-KA-04) ───────────────────────────────────

/** Identificadores estruturais de regras de normalização. */
export type NormalizationRuleId =
  | 'metadata_canonical'
  | 'mime_canonical'
  | 'encoding_canonical'
  | 'filename_canonical'
  | 'extension_canonical'
  | 'language_placeholder'

/**
 * Regra estrutural aplicada — determinística, sem interpretação semântica.
 * Responde apenas: "como representar internamente?"
 */
export type NormalizationRule = {
  id: NormalizationRuleId
  applied: boolean
  placeholder: boolean
  input: string | null
  output: string | null
  message: string | null
}

/** Issue estrutural de normalização — nunca significado do conteúdo. */
export type NormalizationIssue = {
  rule_id: NormalizationRuleId
  code: string
  message: string
}

/** Sumário estrutural das regras aplicadas. */
export type NormalizationSummary = {
  total_rules: number
  applied: number
  placeholders: number
  issues: number
}

/**
 * Descritor normalizado — representação interna padronizada.
 * Sem bytes, sem texto extraído por OCR, sem embeddings.
 */
export type NormalizedDescriptor = {
  filename: string
  extension: string
  mime: string
  encoding: string
  /** Idioma — placeholder estrutural (não detectado). */
  language: string
  format: string
}

/**
 * Necessidade estrutural de normalização.
 * Declarações brutas apenas — sem I/O, sem OCR, sem parsing semântico.
 */
export type NormalizationNeed = {
  job_id: string
  /** Nome bruto declarado. */
  filename: string | null
  /** MIME bruto declarado — sem sniffing. */
  mime_hint: string | null
  /** Encoding bruto declarado. */
  encoding_hint: string | null
  /** Idioma bruto — placeholder nesta PR. */
  language_hint: string | null
}

/**
 * Resultado estrutural de normalização.
 * Responde apenas: "como este conteúdo deve ser representado internamente?"
 * Nunca interpreta; nunca publica.
 */
export type NormalizationResult = {
  job_id: string
  normalized: true
  descriptor: NormalizedDescriptor
  rules: readonly NormalizationRule[]
  issues: readonly NormalizationIssue[]
  summary: NormalizationSummary
  next_state: 'ready_for_extraction'
  metadata: {
    wired: true
    phase: 'PR-KA-06'
    status: 'publication-preparation-runtime'
    ocr: false
    processing: false
    extraction: true
    publication: false
    interpreted: false
    chunking: false
  }
}

// ── Extraction Runtime DTOs (PR-KA-05) ──────────────────────────────────────

/**
 * Necessidade estrutural de extração.
 * Declarações / referências apenas — sem OCR inteligente, sem IA.
 */
export type ExtractionNeed = {
  job_id: string
  /** Título estrutural declarado. */
  title: string | null
  /** Tipo estrutural (espelho document_type público). */
  document_type: string | null
  /** Referência estrutural ao conteúdo normalizado — sem bytes. */
  content_ref: string | null
  /**
   * Texto estrutural unitário para build de chunks.
   * Sem OCR inteligente; sem enriquecimento semântico.
   */
  content_text: string | null
  /** Filename normalizado (opcional) — auxilia título/tipo. */
  filename: string | null
  /** Formato normalizado (opcional). */
  format: string | null
}

/**
 * Document canônico estrutural (projeção dos contratos públicos KL).
 * Nunca Aggregate Foundation; nunca published/ready consumível.
 */
export type ExtractedDocument = {
  document_id: string
  workspace_id: string
  source_id: string
  title: string
  document_type: string
  scope: string | null
  publication_state: 'draft' | 'processing'
  current_version_id: string | null
  /** true se reutilizado; false se criado nesta extração. */
  resolved_existing: boolean
}

/**
 * Version canônica estrutural (projeção dos contratos públicos KL).
 * Sempre draft/processing nesta PR — nunca ready / published.
 */
export type ExtractedVersion = {
  version_id: string
  document_id: string
  version_number: number
  publication_state: 'draft' | 'processing'
  content_hash: string | null
}

/**
 * Chunk canônico estrutural (projeção dos contratos públicos KL).
 * Unidade estrutural citável — sem embedding, sem interpretação.
 */
export type ExtractedChunk = {
  chunk_id: string
  version_id: string
  document_id: string
  ordinal: number
  content_ref: string | null
  text: string | null
}

/** Issue estrutural de extração — nunca significado semântico. */
export type ExtractionIssue = {
  code: string
  message: string
  stage: 'source' | 'document' | 'version' | 'chunk'
}

/** Sumário estrutural da extração. */
export type ExtractionSummary = {
  source_resolved: boolean
  document_created: boolean
  document_resolved: boolean
  version_created: boolean
  chunks_created: number
  issues: number
}

/**
 * Resultado estrutural de extração.
 * Responde: "Source → Document → Version → Chunk materializados?"
 * Nunca publica; nunca indexa; nunca interpreta; nunca recomenda.
 */
export type ExtractionResult = {
  job_id: string
  extracted: true
  source_id: string
  document: ExtractedDocument
  version: ExtractedVersion
  chunks: readonly ExtractedChunk[]
  issues: readonly ExtractionIssue[]
  summary: ExtractionSummary
  next_state: 'ready_for_publication_preparation'
  metadata: {
    wired: true
    phase: 'PR-KA-06'
    status: 'publication-preparation-runtime'
    ocr: false
    processing: false
    publication: false
    publicationPreparation: true
    search: false
    intelligence: false
    interpreted: false
    embeddings: false
  }
}

// ── Publication Preparation Runtime DTOs (PR-KA-06) ─────────────────────────

/**
 * Necessidade estrutural de preparação para publicação.
 * Referências apenas — sem bytes, sem autorização de disponibilidade.
 */
export type PublicationPreparationNeed = {
  job_id: string
  /**
   * Document alvo (opcional). Se omitido, resolve via Source do Job.
   */
  document_id: string | null
  /**
   * Version alvo (opcional). Se omitida, usa current_version_id do Document.
   */
  version_id: string | null
}

/** Issue estrutural de preparação — nunca significado semântico. */
export type PublicationPreparationIssue = {
  code: string
  message: string
  stage: 'source' | 'document' | 'version' | 'chunk' | 'chain' | 'eligibility'
}

/**
 * View estrutural de elegibilidade — responde "pode ser publicado?"
 * Nunca autoriza Publication Runtime. Sem Search / Intelligence.
 */
export type PublicationEligibilityView = {
  eligible: boolean
  source_confirmed: boolean
  document_confirmed: boolean
  version_confirmed: boolean
  chunks_confirmed: boolean
  chain_intact: boolean
  reasons: readonly string[]
}

/** Sumário estrutural da preparação. */
export type PublicationPreparationSummary = {
  source_confirmed: boolean
  document_confirmed: boolean
  version_confirmed: boolean
  chunks_confirmed: boolean
  chunk_count: number
  chain_intact: boolean
  eligible: boolean
  issues: number
}

/**
 * Resultado estrutural de Publication Preparation.
 * Responde apenas: "este conjunto de artefatos pode ser publicado?"
 * Nunca publica; nunca indexa; nunca interpreta; nunca recomenda.
 */
export type PublicationPreparationResult = {
  job_id: string
  prepared: true
  eligible: boolean
  source_id: string
  document_id: string | null
  version_id: string | null
  chunk_ids: readonly string[]
  eligibility: PublicationEligibilityView
  issues: readonly PublicationPreparationIssue[]
  summary: PublicationPreparationSummary
  next_state: 'ready_for_publication'
  metadata: {
    wired: true
    phase: 'PR-KA-06'
    status: 'publication-preparation-runtime'
    publication: false
    publicationPreparation: true
    search: false
    intelligence: false
    interpreted: false
    embeddings: false
    indexed: false
  }
}

/**
 * @deprecated Preferir PublicationPreparationResult (PR-KA-06).
 * Alias de compatibilidade estrutural do BC.
 */
export type PublicationPreparation = PublicationPreparationResult
