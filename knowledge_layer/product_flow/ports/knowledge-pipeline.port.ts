/**
 * KnowledgePipelinePort — contrato intake/knowledge via KS (PR-USER-02).
 *
 * Conhece apenas a porta pública `@/knowledge_layer` (KnowledgeServices injetado).
 * Nunca importa acquisition/, product_publication/, search/, intelligence/.
 */

import type { PipelineStateView, ProductFlowNeed } from './public-types'

export type KnowledgePipelinePort = {
  /**
   * Valida presença das superfícies públicas KS necessárias à cadeia
   * (productPublication / acquisition / search / intelligence).
   * Não chama métodos de execução.
   */
  validateKnowledgeContracts(need: ProductFlowNeed): Promise<PipelineStateView>
}
