/**
 * knowledge_layer/product_publication/ports/import.port
 *
 * Contrato Import Orchestration de produto (PR-PUB-04).
 * Import = intenção + orquestração; aquisição via KS → Acquisition.
 * Sem upload físico. Sem Validation/Normalization/Extraction/Publication.
 */

import type {
  ImportHistory,
  ImportNeed,
  ImportSummary,
  ImportView,
  ProductPublicationScope,
} from './public-types'

export type ImportServicePort = {
  /** Cria intenção de import (estado created). */
  createImport(need: ImportNeed): Promise<ImportView>

  /** Registra Source estrutural via KS.acquisition.registerSource. */
  registerImport(importId: string): Promise<ImportView>

  /** Enfileira import para dispatch (estado queued). */
  queueImport(importId: string): Promise<ImportView>

  /**
   * Despacha para Acquisition via KS.acquisition.createJob.
   * Terminal desta PR: waiting_acquisition.
   */
  dispatchToAcquisition(importId: string): Promise<ImportView>

  /** Resolve view do import. */
  resolveImport(importId: string): Promise<ImportView>

  /** Lista imports do escopo. */
  listImports(
    scope: ProductPublicationScope,
  ): Promise<readonly ImportView[]>

  /** Sumário compacto do import. */
  getSummary(importId: string): Promise<ImportSummary>

  /** Histórico append-only de orquestração. */
  getHistory(importId: string): Promise<ImportHistory>
}
