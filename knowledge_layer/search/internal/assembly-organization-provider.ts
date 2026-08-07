/**
 * knowledge_layer/search/internal/assembly-organization-provider — estratégias futuras.
 *
 * PR-SR-06: contrato de organização estrutural apenas.
 * Sem algoritmo semântico, sem ranking por IA, sem prompts/LLM.
 * Extensão futura de políticas de organização (agrupar/ordenar) —
 * nunca seleção, localização ou geração de conhecimento.
 */

import type { KlNormalizedAssemblyHit } from '../ports/public-types'

/**
 * Contrato de estratégia de organização estrutural.
 * Único ponto de extensão para políticas futuras — sem implementação de IA.
 */
export type AssemblyOrganizationProvider = {
  /**
   * Ajusta a organização estrutural de hits já normalizados.
   * Não consulta índices; não seleciona; não executa IA; não recalcula scores.
   */
  organize(
    hits: readonly KlNormalizedAssemblyHit[],
  ): readonly KlNormalizedAssemblyHit[]
}

/**
 * Estratégia estrutural padrão: preserva a ordem definida pelo Retrieval.
 * Sem reordenação semântica.
 */
export function createStructuralAssemblyOrganization(): AssemblyOrganizationProvider {
  return {
    organize(hits) {
      return hits.map((h) => ({
        ...h,
        ref: { ...h.ref },
        metadata: { ...h.metadata },
      }))
    },
  }
}
