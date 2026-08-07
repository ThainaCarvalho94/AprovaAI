/**
 * KnowledgeUploadPort — handoff para Knowledge Services (PR-DOC-05).
 *
 * Emite apenas file_ref + metadados opacos.
 * Consome exclusivamente `@/knowledge_layer` público:
 *   · productPublication.import.createImport
 *   · acquisition.registerSource
 *   · acquisition.createJob
 *   · acquisition.resolveJob (leitura)
 *
 * Nunca importa acquisition/** · product_publication/** · create*Runtime.
 */

/** Necessidade de handoff — só file_ref opaco + metadados. */
export type KnowledgeHandoffNeed = {
  upload_id: string
  file_ref: string
  checksum: string | null
  size_bytes: number | null
  format_hint: string | null
  correlation_ref: string | null
  workspace_id: string
  user_id: string | null
  source_label: string | null
}

/**
 * Resultado oficial do handoff (PR-DOC-05).
 * Product Publication = porta de entrada; Acquisition separado (Acquire ≠ Publish).
 */
export type KnowledgeHandoff = {
  upload_id: string
  file_ref: string
  accepted: true
  import_id: string
  acquisition_job_id: string
  source_id: string
  correlation_id: string
  handed_off_at: string
}

/** Alias estrutural — view do handoff. */
export type KnowledgeHandoffView = KnowledgeHandoff

/** Projeção Import (Product Publication) — sem mutar runtime. */
export type KnowledgeImportView = {
  import_id: string
  state: string
  asset_ref: string | null
  source_ref: string | null
  job_ref: string | null
  empty: boolean
}

/** Projeção Acquisition Job — via resolveJob público. */
export type KnowledgeJobView = {
  job_id: string
  state: string
  source_id: string
  format_hint: string | null
  reason: string | null
}

/** Source registrado via acquisition.registerSource. */
export type KnowledgeRegistration = {
  source_id: string
  kind: string
  label: string | null
  external_ref: string | null
  channel: string
  registered_at: string
}

export type KnowledgeUploadPort = {
  /**
   * Entrega file_ref opaco ao plano Knowledge via APIs públicas.
   * Alias canônico: handoffToKnowledge.
   */
  handoff(need: KnowledgeHandoffNeed): Promise<KnowledgeHandoff>

  /** Nome oficial PR-DOC-05 — equivale a handoff. */
  handoffToKnowledge(need: KnowledgeHandoffNeed): Promise<KnowledgeHandoff>

  /** Resolve Acquisition Job correlacionado (leitura exclusiva). */
  resolveKnowledgeJob(jobId: string): Promise<KnowledgeJobView>

  /** Reexecuta handoff após falha (idempotente se já aceito). */
  retryHandoff(need: KnowledgeHandoffNeed): Promise<KnowledgeHandoff>

  /** Status estrutural da porta. */
  getPortStatus(): {
    knowledgeServices: true
    wired: true
    handoff: true
    phase: 'PR-DOC-06'
  }
}
