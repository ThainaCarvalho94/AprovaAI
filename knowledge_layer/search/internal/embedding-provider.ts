/**
 * knowledge_layer/search/internal/embedding-provider — contrato de geração.
 *
 * PR-SR-03: abstração apenas. Nenhum provider real, sem OpenAI, sem I/O externo.
 * Placeholder produz metadados opacos — sem vetor na superfície.
 */

export type EmbeddingGenerationInput = {
  chunk_id: string
  version_id: string
  embedding_id: string
  semantic_space: string | null
}

/**
 * Resultado estrutural da geração — sem payload vetorial.
 * Provider real (PR futura) preenche model_ref / dimensions; nunca expõe vector.
 */
export type EmbeddingGenerationResult = {
  model_ref: string
  dimensions: number
  metadata: Record<string, unknown>
}

/** Contrato de provider — único ponto de extensão para geração. */
export type EmbeddingProvider = {
  generate(input: EmbeddingGenerationInput): Promise<EmbeddingGenerationResult>
}

/**
 * Placeholder local — determinístico, sem rede, sem vendor.
 * Não produz vetores; apenas prova o ciclo generate → activate.
 */
export function createPlaceholderEmbeddingProvider(): EmbeddingProvider {
  return {
    async generate(input) {
      const space = input.semantic_space ?? 'default'
      return {
        model_ref: 'placeholder://embedding-provider/v1',
        dimensions: 0,
        metadata: {
          provider: 'placeholder',
          chunk_id: input.chunk_id,
          version_id: input.version_id,
          embedding_id: input.embedding_id,
          semantic_space: space,
          vector_payload: false,
        },
      }
    },
  }
}
