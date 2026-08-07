/**
 * knowledge_layer/product_publication/ports/public-types — DTOs estruturais (PR-PUB-11).
 *
 * Contratos de identidade / necessidade / view do Product Publication Runtime.
 * Sem Aggregates, sem Repositories canônicos, sem entidades do Knowledge Layer,
 * sem SQL, sem Asset físico, sem upload/OCR/storage/UI.
 *
 * Entidades de produto são projeção — não verdade canônica (PUB-01 §5).
 * Biblioteca organiza; Import orquestra; Monitoring projeta; Publication publica;
 * History registra trilha append-only (nunca cria Version canônica).
 * Connector Framework registra canais futuros (nunca autentica / importa / sync).
 * Channel Matrix declara formatos/capabilities (nunca executa OCR/parser/upload).
 */

/** Escopo estrutural de um pedido de produto. */
export type ProductPublicationScope = {
  workspace_id: string
  user_id: string | null
  scope: string | null
}

/**
 * Estados de produto (PUB-01 §6) — projeção observável.
 * Não substituem Publication State canônico nem Freeze Rules.
 * Library Conceptual Runtime usa draft | archived (organização).
 */
export type ProductPublicationState =
  | 'draft'
  | 'uploading'
  | 'queued'
  | 'processing'
  | 'published'
  | 'failed'
  | 'archived'
  | 'deleted'

/**
 * Estados da publicação lógica de produto (PR-PUB-08).
 * Terminal: published | failed.
 * ready_for_publication = prontidão observada via KS.acquisition (nunca executa prep).
 */
export type PublicationStatus =
  | 'ready_for_publication'
  | 'published'
  | 'failed'

/** Pedido estrutural de publicação lógica de produto (PR-PUB-08). */
export type PublicationNeed = {
  intent: string
  scope: ProductPublicationScope
  /** Job Acquisition via KS — deve estar ready_for_publication. */
  job_ref: string
  /** Referência opaca de item — nunca bytes / path. */
  item_ref: string | null
  /** Canal de intenção (estrutural; sem I/O). */
  channel_hint: string | null
}

/**
 * Estado da superfície de histórico de produto (PR-PUB-08).
 * Terminal após recordHistory: history_available.
 */
export type HistoryStatus = 'history_available'

/**
 * Pedido estrutural de registro de histórico (PR-PUB-08).
 * Somente após publicação de produto; nunca cria Version canônica.
 */
export type HistoryNeed = {
  intent: string
  scope: ProductPublicationScope
  /** Publicação de produto — deve estar published. */
  publication_ref: string
  item_ref: string | null
  /** Referência opaca de versão de superfície / canônica — nunca bytes. */
  version_ref: string | null
  /** Referência opaca de Document — nunca muta Document. */
  document_ref: string | null
  /** Opaque canonical version ref — só resolução; nunca create. */
  canonical_version_ref: string | null
  event: string | null
  reason: string | null
}

/** Entrada append-only do histórico de publicação de produto. */
export type PublicationHistoryEntry = {
  event: string
  at: string
  status: PublicationStatus | null
  acquisition_state: string | null
  reason: string | null
}

/** Resultado estrutural da decisão de publicação. */
export type PublicationResult = {
  publication_id: string
  job_ref: string
  item_ref: string | null
  status: PublicationStatus
  acquisition_state: string | null
  scope: ProductPublicationScope
  reason: string | null
  empty: boolean
  metadata: {
    wired: true
    phase: 'PR-PUB-08'
    status: 'monitoring-surface-runtime'
    publishes_only: true
    owns_job_truth: false
    acquire_equals_publish: false
    upload: false
    processing: false
    search: false
    intelligence: false
  }
}

/** Sumário estrutural compacto da publicação. */
export type PublicationSummary = {
  publication_id: string
  workspace_id: string
  job_ref: string
  item_ref: string | null
  status: PublicationStatus
  history_entries: number
  empty: boolean
  metadata: {
    wired: true
    phase: 'PR-PUB-08'
    status: 'monitoring-surface-runtime'
    publishes_only: true
  }
}

/** View estrutural de item publicado (superfície de produto). */
export type PublishedItemView = {
  publication_id: string
  job_ref: string
  item_ref: string | null
  status: PublicationStatus
  acquisition_state: string | null
  scope: ProductPublicationScope
  reason: string | null
  published: boolean
  empty: boolean
  metadata: {
    wired: true
    phase: 'PR-PUB-08'
    status: 'monitoring-surface-runtime'
    publishes_only: true
    owns_job_truth: false
    acquire_equals_publish: false
    upload: false
    processing: false
    search: false
    intelligence: false
  }
}

/**
 * Pedido estrutural de organização na Biblioteca (PR-PUB-03).
 * Nunca carrega bytes, nunca dispara upload/processamento/publicação.
 */
export type LibraryNeed = {
  intent: string
  scope: ProductPublicationScope
  label: string | null
  /** Biblioteca alvo (null = criar / resolver current do scope). */
  library_id: string | null
  /** Pasta alvo opcional (organização). */
  folder_id: string | null
  /** Coleção alvo opcional (organização). */
  collection_id: string | null
  /** Referência opaca de publicação — nunca publica. */
  publication_ref: string | null
  /** Referência opaca de asset — nunca bytes. */
  asset_ref: string | null
  /** Referência opaca de histórico. */
  history_ref: string | null
}

/** Referência opaca de publicação (estrutural). */
export type PublicationReference = {
  ref: string
}

/** Referência opaca de asset (estrutural — nunca bytes). */
export type AssetReference = {
  ref: string
}

/** Referência opaca de histórico (estrutural). */
export type HistoryReference = {
  ref: string
}

/**
 * View estrutural de publicação de produto (orquestrador / stub).
 * PublicationService usa PublicationResult / PublishedItemView (PR-PUB-08).
 */
export type PublicationView = {
  publication_id: string | null
  item_ref: string | null
  state: ProductPublicationState
  scope: ProductPublicationScope
  eligible: boolean
  empty: boolean
  metadata: {
    wired: false
    phase: 'PR-PUB-08'
    status: 'monitoring-surface-runtime'
    acquire_equals_publish: false
  }
}

/** View estrutural da biblioteca de produto (PUB-01 §5 — sem filesystem de Assets). */
export type LibraryView = {
  library_id: string
  workspace_id: string
  label: string | null
  item_count: number
  collection_count: number
  folder_count: number
  empty: boolean
  metadata: {
    wired: true
    phase: 'PR-PUB-08'
    status: 'monitoring-surface-runtime'
    exposes_asset: false
    organizes_only: true
    upload: false
    publication: false
    processing: false
  }
}

/** View estrutural de coleção de produto (projeção — não Aggregate canônico). */
export type CollectionView = {
  collection_id: string
  library_id: string
  label: string | null
  folder_id: string | null
  item_count: number
  empty: boolean
  metadata: {
    wired: true
    phase: 'PR-PUB-08'
    status: 'monitoring-surface-runtime'
    canonical_collection: false
  }
}

/** View estrutural de pasta de produto (projeção hierárquica). */
export type FolderView = {
  folder_id: string
  library_id: string
  label: string | null
  parent_folder_id: string | null
  item_count: number
  empty: boolean
  metadata: {
    wired: true
    phase: 'PR-PUB-08'
    status: 'monitoring-surface-runtime'
    filesystem: false
  }
}

/** Item de biblioteca — Knowledge / item de produto; nunca Asset. */
export type LibraryItemView = {
  item_id: string
  library_id: string
  label: string | null
  state: ProductPublicationState
  folder_id: string | null
  collection_id: string | null
  publication_ref: string | null
  /** Referência opaca — nunca bytes. */
  asset_ref: string | null
  history_ref: string | null
  empty: boolean
  metadata: {
    wired: true
    phase: 'PR-PUB-08'
    status: 'monitoring-surface-runtime'
    exposes_asset: false
    upload: false
    publication: false
    processing: false
  }
}

/** Sumário estrutural da biblioteca current (resolveCurrent). */
export type LibrarySummary = {
  library_id: string
  workspace_id: string
  label: string | null
  item_count: number
  active_item_count: number
  archived_item_count: number
  collection_count: number
  folder_count: number
  empty: boolean
  metadata: {
    wired: true
    phase: 'PR-PUB-08'
    status: 'monitoring-surface-runtime'
    organizes_only: true
  }
}

/** Entrada append-only do histórico organizacional da biblioteca. */
export type LibraryHistoryEntry = {
  event: string
  at: string
  state: ProductPublicationState | null
  reason: string | null
  item_id: string | null
  target_ref: string | null
}

/** Histórico organizacional da biblioteca (append-only; não HistoryService). */
export type LibraryHistory = {
  history_id: string
  library_id: string
  entries: readonly LibraryHistoryEntry[]
  empty: boolean
  metadata: {
    wired: true
    phase: 'PR-PUB-08'
    status: 'monitoring-surface-runtime'
    append_only: true
  }
}

/**
 * Canais de intenção de import (estrutural — sem I/O).
 * Alinhados aos intake channels de Acquisition via KS.
 */
export type ImportChannel = 'manual' | 'drag_drop' | 'batch' | 'connector'

/**
 * Estados do Import Orchestration Runtime (PR-PUB-04).
 * Terminal desta PR: waiting_acquisition.
 * Nunca entra em processing / published (fora de escopo).
 */
export type ImportState =
  | 'created'
  | 'queued'
  | 'waiting_acquisition'
  | 'failed'
  | 'cancelled'

/**
 * Pedido estrutural de orquestração de import (PR-PUB-04).
 * Nunca carrega bytes; nunca dispara upload físico / OCR / parsing.
 */
export type ImportNeed = {
  intent: string
  scope: ProductPublicationScope
  channel: ImportChannel
  /** Referência opaca de asset — nunca bytes / path. */
  asset_ref: string | null
  source_label: string | null
  source_kind: 'official' | 'personal' | 'imported' | 'connector'
  format_hint: string | null
  /** Biblioteca alvo opcional (organização; Import não muta Library). */
  library_id: string | null
}

/** View estrutural de Import de produto (orquestração → Acquisition via KS). */
export type ImportView = {
  import_id: string
  state: ImportState
  scope: ProductPublicationScope
  channel: ImportChannel
  asset_ref: string | null
  source_ref: string | null
  job_ref: string | null
  reason: string | null
  empty: boolean
  metadata: {
    wired: true
    phase: 'PR-PUB-08'
    status: 'monitoring-surface-runtime'
    upload: false
    processing: false
    publication: false
    orchestrates_only: true
  }
}

/** Alias de compatibilidade — preferir ImportView (PR-PUB-04). */
export type ImportJobView = ImportView

/** Entrada append-only do histórico de orquestração do import. */
export type ImportHistoryEntry = {
  event: string
  at: string
  state: ImportState | null
  reason: string | null
  source_ref: string | null
  job_ref: string | null
}

/** Histórico de orquestração do import (append-only; não HistoryService). */
export type ImportHistory = {
  history_id: string
  import_id: string
  entries: readonly ImportHistoryEntry[]
  empty: boolean
  metadata: {
    wired: true
    phase: 'PR-PUB-08'
    status: 'monitoring-surface-runtime'
    append_only: true
  }
}

/** Sumário estrutural compacto do import. */
export type ImportSummary = {
  import_id: string
  workspace_id: string
  state: ImportState
  channel: ImportChannel
  source_ref: string | null
  job_ref: string | null
  history_entries: number
  empty: boolean
  metadata: {
    wired: true
    phase: 'PR-PUB-08'
    status: 'monitoring-surface-runtime'
    orchestrates_only: true
  }
}

/** View estrutural de histórico de produto (append-only; agregação, não reescrita). */
export type PublicationHistoryView = {
  history_id: string
  publication_ref: string
  item_ref: string | null
  version_ref: string | null
  document_ref: string | null
  status: HistoryStatus
  entries: readonly PublicationHistoryEntry[]
  empty: boolean
  metadata: {
    wired: true
    phase: 'PR-PUB-08'
    status: 'monitoring-surface-runtime'
    append_only: true
    history_service: true
    creates_canonical_version: false
    mutates_foundation: false
    upload: false
    processing: false
    search: false
    intelligence: false
  }
}

/**
 * View estrutural de versão de superfície de produto (PR-PUB-08).
 * Nunca é Version canônica Foundation — apenas marcador append-only.
 */
export type PublicationVersionView = {
  version_ref: string
  history_id: string
  publication_ref: string
  item_ref: string | null
  document_ref: string | null
  canonical_version_ref: string | null
  /** Prontidão canônica observada via KS — null se não resolvida. */
  canonical_ready: boolean | null
  sequence: number
  at: string
  empty: boolean
  metadata: {
    wired: true
    phase: 'PR-PUB-08'
    status: 'monitoring-surface-runtime'
    append_only: true
    creates_canonical_version: false
    mutates_foundation: false
    upload: false
    processing: false
    search: false
    intelligence: false
  }
}

/** Timeline consistente de eventos + versões de superfície por item. */
export type PublicationTimeline = {
  item_ref: string
  events: readonly {
    at: string
    event: string
    publication_ref: string | null
    version_ref: string | null
    status: PublicationStatus | HistoryStatus | null
    reason: string | null
  }[]
  version_count: number
  history_count: number
  empty: boolean
  metadata: {
    wired: true
    phase: 'PR-PUB-08'
    status: 'monitoring-surface-runtime'
    append_only: true
    creates_canonical_version: false
    mutates_foundation: false
  }
}

/** Sumário estrutural compacto do histórico de produto. */
export type HistorySummary = {
  workspace_id: string
  history_count: number
  entry_count: number
  version_count: number
  empty: boolean
  metadata: {
    wired: true
    phase: 'PR-PUB-08'
    status: 'monitoring-surface-runtime'
    append_only: true
    history_service: true
    creates_canonical_version: false
  }
}

/**
 * Estágios do pipeline visual (PR-PUB-05).
 * Projeção das etapas Acquisition — nunca execução.
 */
export type PipelineStage =
  | 'queued'
  | 'waiting_validation'
  | 'waiting_normalization'
  | 'waiting_extraction'
  | 'waiting_publication_preparation'
  | 'ready_for_publication'
  | 'completed'
  | 'failed'

/**
 * Pedido estrutural de projeção de pipeline (PR-PUB-05).
 * Nunca carrega bytes; nunca dispara etapas Acquisition.
 */
export type MonitoringNeed = {
  intent: string
  scope: ProductPublicationScope
  /** Job Acquisition via KS — referência opaca. */
  job_ref: string
  /** Import de produto correlacionado (opcional). */
  import_ref: string | null
}

/** Entrada append-only do histórico de projeção. */
export type PipelineHistoryEntry = {
  event: string
  at: string
  stage: PipelineStage | null
  acquisition_state: string | null
  reason: string | null
}

/** Projeção visual completa do pipeline de um Job. */
export type PipelineProjection = {
  projection_id: string
  job_ref: string
  import_ref: string | null
  stage: PipelineStage
  acquisition_state: string | null
  scope: ProductPublicationScope
  reason: string | null
  empty: boolean
  metadata: {
    wired: true
    phase: 'PR-PUB-08'
    status: 'monitoring-surface-runtime'
    projects_only: true
    owns_job_truth: false
    upload: false
    processing: false
    publication: false
  }
}

/** Progresso visual do pipeline (estágios alcançados). */
export type PipelineProgress = {
  projection_id: string
  job_ref: string
  stage: PipelineStage
  /** Índice 0-based no caminho feliz (failed = -1). */
  stage_index: number
  /** Percentual 0–100 no caminho feliz (failed = 0). */
  percent: number
  stages: readonly {
    stage: PipelineStage
    reached: boolean
    current: boolean
  }[]
  failed: boolean
  empty: boolean
  metadata: {
    wired: true
    phase: 'PR-PUB-08'
    status: 'monitoring-surface-runtime'
    projects_only: true
    owns_job_truth: false
  }
}

/** Projeção compacta do Job (produto × Acquisition). */
export type JobProjection = {
  job_ref: string
  projection_id: string
  stage: PipelineStage
  acquisition_state: string | null
  import_ref: string | null
  reason: string | null
  empty: boolean
  metadata: {
    wired: true
    phase: 'PR-PUB-08'
    status: 'monitoring-surface-runtime'
    projects_only: true
    owns_job_truth: false
  }
}

/** View estrutural de monitoramento operacional de produto (projeções). */
export type MonitoringView = {
  healthy: boolean
  active_jobs: number
  failed_jobs: number
  published_items: number
  projection_count: number
  empty: boolean
  metadata: {
    wired: true
    phase: 'PR-PUB-08'
    status: 'monitoring-surface-runtime'
    owns_job_truth: false
    projects_only: true
    publication: false
    processing: false
    upload: false
  }
}

/**
 * Item agregado da Monitoring Surface (PR-PUB-08).
 * Projeção de Job ou publicação observada — nunca verdade canônica.
 */
export type MonitoringSurfaceItem = {
  kind: 'job' | 'publication'
  ref: string
  status: string
  stage: PipelineStage | null
  acquisition_state: string | null
  reason: string | null
}

/** View estrutural de Job na Monitoring Surface (somente leitura). */
export type MonitoringJobView = {
  job_ref: string
  projection_id: string | null
  stage: PipelineStage | null
  acquisition_state: string | null
  import_ref: string | null
  active: boolean
  failed: boolean
  reason: string | null
  empty: boolean
  metadata: {
    wired: true
    phase: 'PR-PUB-08'
    status: 'monitoring-surface-runtime'
    read_only: true
    owns_job_truth: false
    monitoring_surface: true
    mutates_states: false
    publishes: false
    processing: false
    upload: false
    search: false
    intelligence: false
  }
}

/** View estrutural de publicação na Monitoring Surface (somente leitura). */
export type MonitoringPublicationView = {
  publication_id: string
  job_ref: string
  item_ref: string | null
  status: PublicationStatus
  acquisition_state: string | null
  published: boolean
  reason: string | null
  empty: boolean
  metadata: {
    wired: true
    phase: 'PR-PUB-08'
    status: 'monitoring-surface-runtime'
    read_only: true
    owns_job_truth: false
    monitoring_surface: true
    mutates_states: false
    publishes: false
    processing: false
    upload: false
    search: false
    intelligence: false
  }
}

/** Sumário operacional compacto da Monitoring Surface. */
export type MonitoringSummary = {
  workspace_id: string
  active_jobs: number
  failed_jobs: number
  published_items: number
  projection_count: number
  healthy: boolean
  empty: boolean
  metadata: {
    wired: true
    phase: 'PR-PUB-08'
    status: 'monitoring-surface-runtime'
    read_only: true
    monitoring_surface: true
    owns_job_truth: false
  }
}

/**
 * View pública agregada da Monitoring Surface (PR-PUB-08).
 * Resultado de resolveMonitoring / buildMonitoringView.
 */
export type MonitoringSurfaceView = {
  scope: ProductPublicationScope
  summary: MonitoringSummary
  jobs: readonly MonitoringJobView[]
  publications: readonly MonitoringPublicationView[]
  items: readonly MonitoringSurfaceItem[]
  empty: boolean
  metadata: {
    wired: true
    phase: 'PR-PUB-08'
    status: 'monitoring-surface-runtime'
    read_only: true
    owns_job_truth: false
    monitoring_surface: true
    mutates_states: false
    publishes: false
    processing: false
    upload: false
    search: false
    intelligence: false
  }
}

// ── Connector Framework (PR-PUB-10) ─────────────────────────────────────────

/**
 * Identificadores estruturais dos conectores previstos.
 * Todos disabled por padrão — nenhum realiza I/O externo nesta fase.
 */
export type ConnectorId =
  | 'google_drive'
  | 'onedrive'
  | 'dropbox'
  | 'sharepoint'
  | 'gmail'
  | 'outlook'
  | 'manual'
  | 'drag_drop'
  | 'batch'

/** Catálogo oficial de ids previstos (ordem estável). */
export const CONNECTOR_IDS = [
  'google_drive',
  'onedrive',
  'dropbox',
  'sharepoint',
  'gmail',
  'outlook',
  'manual',
  'drag_drop',
  'batch',
] as const satisfies readonly ConnectorId[]

/**
 * Status estrutural do conector.
 * Nesta PR todos permanecem `disabled`.
 */
export type ConnectorStatus = 'disabled' | 'enabled' | 'unavailable'

/**
 * Capacidades estruturais declaradas — intenção apenas.
 * Nenhuma capacidade implica autenticação, upload ou sync real.
 */
export type ConnectorCapability =
  | 'register'
  | 'resolve'
  | 'list'
  | 'import_intent'
  | 'manual_intake'
  | 'batch_intake'
  | 'email_intent'
  | 'cloud_intent'

/** Metadados estruturais embutidos em views do Connector Framework. */
export type ConnectorMetadata = {
  wired: true
  phase: 'PR-PUB-13'
  status: 'product-publication-runtime-complete'
  connectorFramework: true
  channelMatrix: true
  enabled: false
  external: false
  auth: false
  upload: false
  processing: false
  storage: false
  search: false
  intelligence: false
  ui: false
}

/** Descritor estrutural de um conector (contrato de registro). */
export type ConnectorDescriptor = {
  connector_id: ConnectorId
  label: string
  capabilities: readonly ConnectorCapability[]
  status: ConnectorStatus
  enabled: boolean
  channel_hint: string | null
  reason: string | null
}

/** Sumário compacto do Connector Framework. */
export type ConnectorSummary = {
  total: number
  enabled_count: number
  disabled_count: number
  empty: boolean
  metadata: ConnectorMetadata
}

/**
 * View pública de um conector (PR-PUB-10).
 * Resultado de resolveConnector / buildConnectorView / registerConnector.
 */
export type ConnectorView = {
  connector_id: ConnectorId
  label: string
  capabilities: readonly ConnectorCapability[]
  status: ConnectorStatus
  enabled: boolean
  channel_hint: string | null
  reason: string | null
  registered_at: string | null
  empty: boolean
  summary: ConnectorSummary | null
  metadata: ConnectorMetadata
}

// ── Format & OCR Channel Matrix (PR-PUB-11) ─────────────────────────────────

/**
 * Identificadores estruturais dos canais de importação previstos.
 * Matriz apenas declarativa — nenhum canal executa I/O nesta fase.
 */
export type ChannelId =
  | 'manual'
  | 'drag_drop'
  | 'batch'
  | 'connector'
  | 'url'
  | 'youtube'

/** Catálogo oficial de canais previstos (ordem estável). */
export const CHANNEL_IDS = [
  'manual',
  'drag_drop',
  'batch',
  'connector',
  'url',
  'youtube',
] as const satisfies readonly ChannelId[]

/**
 * Formatos estruturais suportados (declaração).
 * Nenhum parser / OCR engine / upload nesta fase.
 */
export type SupportedFormat =
  | 'pdf'
  | 'docx'
  | 'pptx'
  | 'xlsx'
  | 'txt'
  | 'md'
  | 'html'
  | 'image'
  | 'video'
  | 'audio'

/** Catálogo oficial de formatos previstos (ordem estável). */
export const SUPPORTED_FORMATS = [
  'pdf',
  'docx',
  'pptx',
  'xlsx',
  'txt',
  'md',
  'html',
  'image',
  'video',
  'audio',
] as const satisfies readonly SupportedFormat[]

/**
 * Capacidades estruturais declaradas — intenção apenas.
 * OCR permanece capability declarativa (nunca executa).
 * Nenhuma capability implica parser, upload real ou processamento.
 */
export type FormatCapability =
  | 'upload'
  | 'ocr'
  | 'metadata'
  | 'preview'
  | 'versioning'
  | 'connector'
  | 'processing'

/** Catálogo oficial de capabilities previstas (ordem estável). */
export const FORMAT_CAPABILITIES = [
  'upload',
  'ocr',
  'metadata',
  'preview',
  'versioning',
  'connector',
  'processing',
] as const satisfies readonly FormatCapability[]

/** Mapa booleano de capabilities — false quando não suportado. */
export type FormatCapabilityMap = {
  readonly upload: boolean
  readonly ocr: boolean
  readonly metadata: boolean
  readonly preview: boolean
  readonly versioning: boolean
  readonly connector: boolean
  readonly processing: boolean
}

/** Metadados estruturais embutidos em views da Channel Matrix. */
export type ChannelMatrixMetadata = {
  wired: true
  phase: 'PR-PUB-13'
  status: 'product-publication-runtime-complete'
  connectorFramework: true
  channelMatrix: true
  upload: false
  ocr: false
  processing: false
  storage: false
  parser: false
  search: false
  intelligence: false
  ui: false
}

/** View de capabilities de um canal (declarativa). */
export type ChannelCapabilityView = {
  channel_id: ChannelId
  capabilities: FormatCapabilityMap
  /** OCR nunca executa — apenas declaração estrutural. */
  ocr_declarative_only: true
  metadata: ChannelMatrixMetadata
}

/** View de um formato suportado (estrutural). */
export type SupportedFormatView = {
  format: SupportedFormat
  label: string
  channel_ids: readonly ChannelId[]
  capabilities: FormatCapabilityMap
  empty: boolean
  metadata: ChannelMatrixMetadata
}

/** Sumário compacto da Channel Matrix. */
export type ChannelSummary = {
  total_channels: number
  total_formats: number
  empty: boolean
  metadata: ChannelMatrixMetadata
}

/**
 * View pública da matriz canal × formatos (PR-PUB-11).
 * Resultado de resolveChannel / buildChannelMatrix.
 */
export type ChannelMatrixView = {
  channel_id: ChannelId
  label: string
  capabilities: ChannelCapabilityView
  supported_formats: readonly SupportedFormatView[]
  summary: ChannelSummary | null
  empty: boolean
  metadata: ChannelMatrixMetadata
}

/** Marker de contratos — sem leak de Aggregates / SQL / runtimes alheios. */
export const KL_PRODUCT_PUBLICATION_CONTRACTS = {
  area: 'ports',
  phase: 'PR-PUB-13' as const,
  status: 'product-publication-runtime-complete' as const,
  knowledgeServices: true as const,
  publicApi: true as const,
  productPublication: true as const,
  library: true as const,
  import: true as const,
  publication: true as const,
  history: true as const,
  monitoring: true as const,
  monitoringSurface: true as const,
  connectorFramework: true as const,
  channelMatrix: true as const,
  exposesAggregates: false as const,
  exposesRepositories: false as const,
  exposesAsset: false as const,
  exposesUpload: false as const,
  exposesOcr: false as const,
  exposesStorage: false as const,
  exposesProcessing: false as const,
  exposesParser: false as const,
  exposesUi: false as const,
  exposesSearch: false as const,
  exposesIntelligence: false as const,
  exposesAcquisitionInternals: false as const,
  exposesFoundation: false as const,
  exposesExternalConnectors: false as const,
  exposesAuth: false as const,
  wired: true as const,
  organizesOnly: true as const,
  orchestratesImportOnly: true as const,
  projectsPipelineOnly: true as const,
  publishesOnly: true as const,
  recordsHistoryOnly: true as const,
  queriesMonitoringSurfaceOnly: true as const,
  registersConnectorsOnly: true as const,
  declaresChannelMatrixOnly: true as const,
  createsCanonicalVersion: false as const,
} as const
