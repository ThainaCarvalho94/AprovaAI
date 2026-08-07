/**
 * Cache em memória do snapshot do Learning Engine — fail closed (PLA-02 I3/I6).
 * Chaves personalizadas exigem userId válido; segmentos genéricos são recusados.
 */

export const FORBIDDEN_PERSONALIZED_CACHE_USER_SEGMENTS = [
  'session',
  'anonymous',
  'default',
] as const

type SnapshotCacheEntry<T> = {
  promise: Promise<T>
  expiresAt: number
}

const snapshotCache = new Map<string, SnapshotCacheEntry<unknown>>()

export function isValidPersonalizedCacheUserId(
  userId?: string | null,
): userId is string {
  if (typeof userId !== 'string') return false
  const trimmed = userId.trim()
  if (!trimmed) return false
  return !(FORBIDDEN_PERSONALIZED_CACHE_USER_SEGMENTS as readonly string[]).includes(
    trimmed,
  )
}

/**
 * Constrói a chave particionada por userId.
 * Retorna null (fail closed) se userId for ausente ou genérico.
 */
export function buildPersonalizedSnapshotCacheKey(
  userContestId: string | null | undefined,
  userId?: string | null,
): string | null {
  if (!isValidPersonalizedCacheUserId(userId)) return null
  return `${userId}:${userContestId ?? 'active'}`
}

/** Limpa todo o Map — uso reservado a limpeza total (Session Reset em PR futura). */
export function clearLearningEngineSnapshotCache(): void {
  snapshotCache.clear()
}

/**
 * Invalida entradas do snapshotCache.
 * - Sem userContestId e sem userId → clear total.
 * - Sem userId válido → fail closed (noop), exceto o clear total acima.
 * - Com userId válido → remove apenas entradas daquele usuário (contest opcional).
 */
export function invalidateLearningEngineSnapshotCache(
  userContestId?: string | null,
  userId?: string,
): void {
  if (userContestId == null && userId == null) {
    snapshotCache.clear()
    return
  }

  if (!isValidPersonalizedCacheUserId(userId)) {
    return
  }

  for (const key of [...snapshotCache.keys()]) {
    const [cachedUser, cachedContest] = key.split(':')
    const userMatch = cachedUser === userId
    const contestMatch =
      userContestId == null ||
      cachedContest === userContestId ||
      cachedContest === 'active'
    if (userMatch && contestMatch) snapshotCache.delete(key)
  }
}

type SnapshotLike = {
  userId: string
  contest: { userContestId: string }
}

/**
 * Lê/grava o Map apenas com userId válido.
 * Sem userId válido: não lê nem grava chave genérica (fail closed); executa o loader sem cache.
 * Após resolve, remove a chave de request se diferir da chave canônica (anti dual-key).
 */
export async function loadWithPersonalizedSnapshotCache<T extends SnapshotLike>(
  userContestId: string | null | undefined,
  userId: string | undefined,
  load: () => Promise<T>,
  ttlMs: number,
): Promise<T> {
  const key = buildPersonalizedSnapshotCacheKey(userContestId, userId)
  if (key == null) {
    return load()
  }

  const now = Date.now()
  const cached = snapshotCache.get(key) as SnapshotCacheEntry<T> | undefined
  if (cached && cached.expiresAt > now) {
    return cached.promise
  }

  const promise = load().then((snapshot) => {
    const resolvedUserId = snapshot.userId
    const resolvedKey = buildPersonalizedSnapshotCacheKey(
      snapshot.contest.userContestId,
      resolvedUserId,
    )

    if (resolvedKey == null) {
      snapshotCache.delete(key)
      return snapshot
    }

    const entry: SnapshotCacheEntry<T> = {
      promise: Promise.resolve(snapshot),
      expiresAt: Date.now() + ttlMs,
    }
    snapshotCache.set(resolvedKey, entry)

    if (resolvedKey !== key) {
      snapshotCache.delete(key)
    }

    return snapshot
  })

  snapshotCache.set(key, {
    promise,
    expiresAt: now + ttlMs,
  })

  try {
    return await promise
  } catch (error) {
    snapshotCache.delete(key)
    throw error
  }
}

/** Somente testes — lista chaves atuais do Map. */
export function listSnapshotCacheKeysForTests(): string[] {
  return [...snapshotCache.keys()]
}

/** Somente testes — esvazia o Map. */
export function resetSnapshotCacheForTests(): void {
  snapshotCache.clear()
}
