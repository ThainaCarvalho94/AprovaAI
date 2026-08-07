/** Normaliza joins do PostgREST que podem vir como objeto ou array. */
export function unwrapOne<T>(value: T | T[] | null | undefined): T | null {
  if (!value) return null
  return Array.isArray(value) ? (value[0] ?? null) : value
}
