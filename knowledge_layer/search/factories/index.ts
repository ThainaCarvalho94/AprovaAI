/**
 * knowledge_layer/search/factories — composição-only.
 *
 * PR-SR-01…07: compõe Embedding / Index / Retrieval / Assembly / Search.
 * PR-SR-09: Search Runtime completo — sem mudança de composição.
 * Applications NÃO importam este diretório (Boundary Freeze).
 */

export { createSearchRuntime } from './create-search-runtime'
export type { SearchRuntimeDeps } from './create-search-runtime'

export const KL_SEARCH_FACTORIES = {
  area: 'factories',
  phase: 'PR-SR-09' as const,
  status: 'search-runtime-complete' as const,
  composesOnly: true as const,
} as const
