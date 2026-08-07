/**
 * UploadServicePort — fachada de orquestração (PR-DOC-05).
 *
 * Lifecycle estrutural até emissão de file_ref + handoff KS.
 * Conhece Frontend → Storage Adapter → Knowledge (via portas).
 * Nunca conhece internals do Knowledge Layer.
 * Sem transferência de bytes · sem parsing · sem OCR · sem IA.
 */

import type {
  KnowledgeHandoff,
  KnowledgeJobView,
} from './knowledge-upload.port'
import type {
  KnowledgeCorrelation,
  UploadCompletedView,
  UploadCompletionNeed,
  UploadJobView,
  UploadLifecycle,
  UploadMetadata,
  UploadReference,
  UploadRegistration,
  UploadRequest,
  UploadScope,
  UploadStatusView,
} from './public-types'

export type UploadServicePort = {
  /** Metadata de boundary / handoff. */
  getMetadata(): UploadMetadata

  /** Status estrutural — knowledge-handoff-runtime. */
  getStatus(): UploadStatusView

  /**
   * Registra intenção de upload → estado `selected`.
   * Não transfere bytes. Não emite file_ref.
   */
  registerUpload(request: UploadRequest): Promise<UploadRegistration>

  /**
   * Completa upload estrutural: selected → uploading → uploaded.
   * Invoca putObject estrutural (sem bytes). Não emite file_ref.
   */
  completeUpload(
    need: UploadCompletionNeed,
  ): Promise<UploadCompletedView>

  /**
   * Emite file_ref canônico imutável: uploaded → registered | duplicate.
   */
  emitFileReference(uploadId: string): Promise<UploadReference>

  /**
   * Handoff oficial Upload → Knowledge Services (PR-DOC-05).
   * Exige sessão registered|duplicate com file_ref.
   * Consome apenas `@/knowledge_layer` público.
   */
  handoffToKnowledge(uploadId: string): Promise<KnowledgeHandoff>

  /**
   * Resolve Acquisition Job correlacionado ao upload.
   */
  resolveKnowledgeJob(uploadId: string): Promise<KnowledgeJobView>

  /**
   * Resolve correlação operacional completa (append-only history).
   */
  resolveCorrelation(uploadId: string): Promise<KnowledgeCorrelation>

  /**
   * Reexecuta handoff após falha (idempotente se já aceito).
   */
  retryHandoff(uploadId: string): Promise<KnowledgeHandoff>

  /** Resolve projeção de lifecycle por upload_id. */
  resolveUpload(uploadId: string): Promise<UploadLifecycle>

  /**
   * Cancela sessão pré-handoff (antes de registered).
   * Seguro: sem file_ref ou mantém imutável se já emitido (falha tipada).
   */
  cancelUpload(uploadId: string): Promise<UploadLifecycle>

  /** Lista sessões estruturais (filtro opcional por scope). */
  listUploads(scope?: Partial<UploadScope> | null): Promise<UploadLifecycle[]>

  /**
   * Alias estrutural → registerUpload (compat PR-DOC-02/03).
   * Retorna projeção UploadJobView.
   */
  select(request: UploadRequest): Promise<UploadJobView>

  /**
   * Alias estrutural → completeUpload (compat).
   */
  upload(uploadId: string): Promise<UploadJobView>

  /**
   * Alias estrutural → emitFileReference (compat).
   */
  register(uploadId: string): Promise<UploadJobView>

  /** Alias estrutural → resolveUpload como JobView. */
  getJob(uploadId: string): Promise<UploadJobView>
}
