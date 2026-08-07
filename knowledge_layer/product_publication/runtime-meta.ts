/**

 * Identidade de fase do Product Publication Runtime (PR-PUB-13).

 *

 * Final Cleanup & Runtime Complete — sincronização documental sem mudança funcional.

 * Sem upload, Storage, OCR engine, parser, processamento, autenticação ou UI.

 *

 * Status oficial: `product-publication-runtime-complete`.

 * Não altera Foundation Runtime (`foundation-runtime-complete`).

 * Não altera Search Runtime (`search-runtime-complete`).

 * Não altera Intelligence Runtime (`intelligence-runtime-complete`).

 * Não altera Consumer Integration (`consumer-integration-complete`).

 * Não altera Acquisition Runtime (`acquisition-runtime-complete`).

 * Não altera Learning Engine.

 * Não altera Connector Framework / Channel Matrix (comportamento preservado).

 */

export const PRODUCT_PUBLICATION_RUNTIME_META = {

  module: 'knowledge_layer/product_publication' as const,

  boundedContext: 'product-publication' as const,

  phase: 'PR-PUB-13' as const,

  status: 'product-publication-runtime-complete' as const,

  publicDoor: 'knowledge-services' as const,

  knowledgeServices: true as const,

  publicApi: true as const,

  /** Library + Import + Monitoring + Publication + History + MonitoringSurface + Connectors + ChannelMatrix. */

  wired: true as const,

  foundation: 'foundation-runtime-complete' as const,

  search: 'search-runtime-complete' as const,

  intelligence: 'intelligence-runtime-complete' as const,

  consumerIntegration: 'consumer-integration-complete' as const,

  acquisition: 'acquisition-runtime-complete' as const,

  /** Learning Engine / Mentor — fora de escopo deste BC. */

  learningEngine: false as const,

  mentorAi: false as const,

  /** Capabilities. */

  library: true as const,

  import: true as const,

  publication: true as const,

  history: true as const,

  monitoring: true as const,

  monitoringSurface: true as const,

  connectorFramework: true as const,

  channelMatrix: true as const,

  upload: false as const,

  storage: false as const,

  ocr: false as const,

  processing: false as const,

  ui: false as const,

} as const



export type ProductPublicationRuntimeMeta =

  typeof PRODUCT_PUBLICATION_RUNTIME_META


