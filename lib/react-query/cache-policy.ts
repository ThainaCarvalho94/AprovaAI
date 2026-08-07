/**
 * Política de cache React Query — domínio Contest / Matérias / Knowledge / LE.
 *
 * Defaults globais (provider): staleTime 60s, refetchOnWindowFocus false, retry 1.
 * Sobrescreva apenas quando o domínio exigir janela diferente.
 */

/** Dados estruturais Contest (matérias, assuntos, árvores, conteúdo oficial). */
export const STRUCTURAL_STALE_MS = 60_000

/** Snapshot do Learning Engine e queries com efeito colateral (missão / prep / card). */
export const LEARNING_ENGINE_STALE_MS = 30_000

/**
 * TTL do cache em memória do repositório LE — alinhado ao staleTime do RQ
 * para que efeitos colaterais reutilizem o mesmo snapshot enquanto a query
 * ainda é considerada fresh.
 */
export const LEARNING_ENGINE_REPO_TTL_MS = LEARNING_ENGINE_STALE_MS

/**
 * Coalesce de `listMatters` no repositório — evita SELECT duplicado quando
 * Matérias e Learning Engine disparam em paralelo (keys RQ distintas).
 */
export const LIST_MATTERS_TTL_MS = STRUCTURAL_STALE_MS
