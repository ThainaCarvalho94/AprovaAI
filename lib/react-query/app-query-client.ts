/**
 * Acesso ao QueryClient da aplicação para Session Reset (PLA-02 §8 etapa 1).
 *
 * Owner: React Query / Platform — limpa exclusivamente o cache de consultas.
 * Não orquestra Session Reset (PR futura); não toca Auth, LE Maps, drafts nem holders.
 */

import type { QueryClient } from '@tanstack/react-query'

let appQueryClient: QueryClient | null = null

/** Registra o QueryClient criado pelo QueryProvider. */
export function bindAppQueryClient(client: QueryClient): void {
  appQueryClient = client
}

/** Retorna o QueryClient da app, ou null se o provider ainda não montou. */
export function getAppQueryClient(): QueryClient | null {
  return appQueryClient
}

/**
 * Limpa todo o cache de consultas da aplicação (`queryClient.clear()`).
 * Uso reservado à etapa 1 do Session Reset.
 * Idempotente: noop se o client ainda não foi vinculado ou o cache já está vazio.
 */
export function resetAppQueryClient(): void {
  appQueryClient?.clear()
}

/** Test-only: remove o vínculo com o QueryClient. */
export function unbindAppQueryClientForTests(): void {
  appQueryClient = null
}
