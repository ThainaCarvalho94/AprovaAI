/**
 * knowledge_layer/product_publication/ports/history.port
 *
 * Contrato History & Versioning de produto (PR-PUB-08).
 * Registra somente eventos de publicação. Append-only (PUB-07 / AP-PUB-09).
 * Nunca cria Version canônica; nunca altera Foundation / Source / Document / Chunk.
 */

import type {
  HistoryNeed,
  HistorySummary,
  ProductPublicationScope,
  PublicationHistoryView,
  PublicationTimeline,
  PublicationVersionView,
} from './public-types'

export type HistoryServicePort = {
  /** Registra histórico append-only após publicação de produto. */
  recordHistory(need: HistoryNeed): Promise<PublicationHistoryView>

  /** Resolve versão de superfície de produto (nunca cria Version canônica). */
  resolvePublicationVersion(
    versionRef: string,
  ): Promise<PublicationVersionView>

  /** Lista históricos de produto no escopo. */
  listHistory(
    scope: ProductPublicationScope,
  ): Promise<readonly PublicationHistoryView[]>

  /** Timeline consistente de eventos + versões de superfície por item. */
  resolveTimeline(itemRef: string): Promise<PublicationTimeline>

  /** Sumário compacto do histórico no escopo. */
  getHistorySummary(scope: ProductPublicationScope): Promise<HistorySummary>
}
