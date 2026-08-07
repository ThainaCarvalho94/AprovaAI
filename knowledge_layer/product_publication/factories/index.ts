/**
 * knowledge_layer/product_publication/factories — composição-only.
 *
 * PR-PUB-13: createProductPublicationRuntime() — Library + Import + Monitoring +
 * Publication + History + MonitoringSurface + Connector Framework + Channel Matrix.
 * ProductPublication permanece NOT_WIRED.
 * Applications NÃO importam este diretório (Boundary Freeze).
 */

export { createProductPublicationRuntime } from './create-product-publication-runtime'
export type { ProductPublicationRuntimeDeps } from './create-product-publication-runtime'

export const KL_PRODUCT_PUBLICATION_FACTORIES = {
  area: 'factories',
  phase: 'PR-PUB-13' as const,
  status: 'product-publication-runtime-complete' as const,
  composesOnly: true as const,
  wired: true as const,
  library: true as const,
  import: true as const,
  publication: true as const,
  history: true as const,
  monitoring: true as const,
  monitoringSurface: true as const,
  connectorFramework: true as const,
  channelMatrix: true as const,
  upload: false as const,
  ocr: false as const,
  storage: false as const,
  processing: false as const,
  ui: false as const,
} as const
