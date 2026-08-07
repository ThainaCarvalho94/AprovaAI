/**
 * knowledge_layer/product_publication/services/history-lifecycle
 *
 * Lifecycle do History & Versioning Surface (PR-PUB-08).
 *
 * published → recordHistory() → history_available → listHistory()
 *   → resolvePublicationVersion()
 *
 * Histórico append-only. Nunca modifica registros anteriores.
 * Nunca cria Version canônica.
 */

export const HISTORY_AVAILABLE = 'history_available' as const

/** Estado terminal da superfície de histórico após recordHistory. */
export const HISTORY_STATUSES = [HISTORY_AVAILABLE] as const

/** Evento padrão ao registrar histórico de publicação. */
export const HISTORY_RECORDED_EVENT = 'history_recorded' as const

/** Evento de publicação que alimenta a trilha de produto. */
export const PUBLISHED_EVENT = 'published' as const
