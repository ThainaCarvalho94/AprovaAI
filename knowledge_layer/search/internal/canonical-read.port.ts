/**
 * knowledge_layer/search/internal/canonical-read.port — kl_core read-only.
 *
 * PR-SR-05: abstração de resolução canônica Chunk → Version → Document → Source.
 * Search Runtime nunca importa repositories/ nem escreve kl_core.
 * Adapter real (SQL) fica fora do boundary; default é identidade + source opcional.
 */

/** Trilha canônica resolvida — sem Asset, sem linhas físicas. */
export type CanonicalTrail = {
  chunk_id: string
  version_id: string
  document_id: string
  source_id: string | null
}

export type CanonicalResolveInput = {
  chunk_id: string
  version_id: string
  document_id: string
}

/**
 * Port de leitura canônica (subset CanonicalReadPort — KL-SR-01 §9).
 * Somente leitura. Nunca muta kl_core.
 */
export type CanonicalReadPort = {
  resolveTrail(input: CanonicalResolveInput): CanonicalTrail | null
}

/**
 * Resolver identidade: preserva âncoras do índice ativo e consulta source
 * via mapa injetável (simula leitura kl_core.document → source_id).
 */
export function createIdentityCanonicalResolver(
  sourceByDocument: ReadonlyMap<string, string | null> = new Map(),
): CanonicalReadPort {
  return {
    resolveTrail(input) {
      if (!input.chunk_id || !input.version_id || !input.document_id) {
        return null
      }
      return {
        chunk_id: input.chunk_id,
        version_id: input.version_id,
        document_id: input.document_id,
        source_id: sourceByDocument.has(input.document_id)
          ? (sourceByDocument.get(input.document_id) ?? null)
          : null,
      }
    },
  }
}
